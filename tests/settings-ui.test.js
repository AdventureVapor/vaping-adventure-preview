const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.MVA_CHROMIUM || undefined });
  const page = await browser.newPage({ viewport: { width: 1365, height: 900 } });
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  await page.addInitScript(() => {
    if (!localStorage.getItem('__mva_settings_test_seeded')) {
      const today = new Date();
      const date = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, '0'), String(today.getDate()).padStart(2, '0')].join('-');
      localStorage.setItem('mva_alpha12', JSON.stringify({
        entries: ['bong', 'cigarette', 'joint'].map(category => ({
          id: 'historic-' + category + '-entry',
          date,
          time: '18:00',
          category,
          device: category === 'bong' ? 'Historic Bong' : '',
          strain: 'Historic mixture',
          puffs: '',
          duration: '',
          temp: '',
          location: '',
          taste: '',
          notes: 'Historical record must remain.'
        })),
        devices: [{ name: 'Historic Bong', category: 'bong' }],
        strains: [{ id: 'historic-material', name: 'Historic mixture', category: 'bong' }],
        photos: [],
        game: { xp: 0, coins: 0, quests: [], courses: {} }
      }));
      localStorage.setItem('__mva_settings_test_seeded', '1');
    }
  });

  try {
    await page.goto('http://127.0.0.1:8080/index.html');
    await page.waitForSelector('#view');
    await page.locator('button.nav[data-page="settings"]').click();
    await page.waitForSelector('.settings-layout');

    const categories = await page.locator('[data-vaping-category]').count();
    if (categories !== 6) throw new Error('Expected six vaping categories, got ' + categories);

    await page.locator('[data-vaping-category="bong"]').uncheck();
    await page.locator('#settings-language').selectOption('en');
    await page.locator('#settings-animation').uncheck();
    if (await page.evaluate(() => localStorage.getItem('mva_login_animation')) !== 'false') {
      throw new Error('Animation off preference was not saved.');
    }

    await page.locator('.settings-card [data-theme-picker]').click();
    await page.waitForSelector('#theme-picker');
    await page.locator('[data-theme-choice="midnight"]').click();
    if (await page.locator('body').getAttribute('data-theme') !== 'midnight') {
      throw new Error('Theme selection was not applied.');
    }
    await page.keyboard.press('Escape');

    // Wait until the asynchronous IndexedDB save has committed before reloading.
    await page.waitForFunction(async () => {
      const database = await new Promise((resolve, reject) => {
        const request = indexedDB.open('mva_local_store', 1);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      try {
        return await new Promise((resolve, reject) => {
          const tx = database.transaction('snapshots', 'readonly');
          const request = tx.objectStore('snapshots').get('current');
          request.onsuccess = () => resolve(JSON.parse(request.result)?.settings?.vapingCategories?.bong === false);
          request.onerror = () => reject(request.error);
        });
      } finally { database.close(); }
    });

    await page.reload();
    await page.locator('button.nav[data-page="settings"]').click();
    await page.waitForSelector('.settings-layout');
    if (await page.locator('[data-vaping-category="bong"]').isChecked()) {
      throw new Error('Category preference did not survive reload.');
    }
    if (await page.locator('#settings-language').inputValue() !== 'en') {
      throw new Error('Language preference did not survive reload.');
    }
    if (await page.locator('#settings-animation').isChecked()) {
      throw new Error('Animation preference did not survive reload.');
    }

    await page.locator('button.nav[data-page="home"]').click();
    const weeklyRows = await page.locator('.home-vaping-category-total strong').allTextContents();
    const expectedRows = ['Vaporizer', 'E-cigarette', 'Tobacco heater', 'Cigarette', 'Joint']
      .map(category => category + ' sessions per day');
    if (JSON.stringify(weeklyRows) !== JSON.stringify(expectedRows)) {
      throw new Error('Overview categories do not match Settings: ' + weeklyRows.join(', '));
    }
    const weeklyTotal = await page.locator('.home-vaping-grand-total .home-vaping-total').innerText();
    if (weeklyTotal !== '2') throw new Error('Expected overview total 2, got ' + weeklyTotal);

    await page.locator('button.nav[data-page="diary"]').click();
    if (!(await page.locator('#view').innerText()).includes('Historic Bong')) {
      throw new Error('Historical entry was hidden or deleted after disabling its category.');
    }
    await page.locator('[data-edit="historic-bong-entry"]').click();
    const editOptions = await page.locator('#f-cat option').evaluateAll(nodes => nodes.map(n => n.value));
    if (!editOptions.includes('bong')) {
      throw new Error('Editing a historical entry must retain its disabled category option.');
    }
    await page.locator('[data-close]').first().click();

    // The migrated save and settings must live in IndexedDB, not only localStorage.
    const indexedState = await page.evaluate(async () => {
      const database = await new Promise((resolve, reject) => {
        const request = indexedDB.open('mva_local_store', 1);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      try {
        return await new Promise((resolve, reject) => {
          const tx = database.transaction('snapshots', 'readonly');
          const request = tx.objectStore('snapshots').get('current');
          request.onsuccess = () => resolve(JSON.parse(request.result));
          request.onerror = () => reject(request.error);
        });
      } finally { database.close(); }
    });
    if (!indexedState.entries.some(entry => entry.id === 'historic-bong-entry')) {
      throw new Error('Migrated IndexedDB save lost the historical diary entry.');
    }
    if (indexedState.settings?.vapingCategories?.bong !== false) {
      throw new Error('Settings were not persisted in the IndexedDB save.');
    }

    // Exercise a payload larger than the usual localStorage quota.
    const largeSaveCheck = await page.evaluate(async () => {
      const payload = {
        entries: [],
        devices: [{ name: 'IndexedDB capacity check', category: 'vaporizer',
          manualData: 'data:application/pdf;base64,' + 'A'.repeat(5 * 1024 * 1024) }],
        strains: [], photos: [], game: { xp: 0, coins: 0, quests: [], courses: {} }
      };
      await saveLocalSnapshot(payload);
      const restored = await loadLocalSnapshot();
      return restored.devices[0].manualData.length;
    });
    if (largeSaveCheck < 5 * 1024 * 1024) {
      throw new Error('IndexedDB did not preserve the large PDF-like payload.');
    }

    if (pageErrors.length) throw new Error('Browser errors: ' + pageErrors.join(' | '));
    console.log('Settings UI tests: all checks passed.');
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exit(1);
});
