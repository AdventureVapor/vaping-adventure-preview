const assert = require('node:assert/strict');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.MVA_CHROMIUM || undefined });
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    const base = new URL(process.env.MVA_TEST_URL || 'http://127.0.0.1:8080');
    await page.route('**/*', route =>
      new URL(route.request().url()).origin === base.origin ? route.continue() : route.abort()
    );
    await page.goto(base.href);
    await page.locator('.mobile-nav [data-page="more"]').click();
    await page.locator('.more-grid [data-page="learn"]').click();
    await page.locator('[data-course="cannabis-teillegalisierung"]').click();
    const panel = page.locator('.cang-original-content');
    for (let number = 1; number <= 18; number++) {
      await panel.waitFor();
      assert.match(await page.locator('.cang-course-toolbar .pill').textContent(), new RegExp('TAFEL '+number+' / 18'));
      assert((await panel.textContent()).trim().length > 100, 'panel '+number+' lost its content');
      assert.equal(await panel.locator('.tafel-navigation, footer').count(), 0, 'standalone controls leaked into panel '+number);
      if (number < 18) await page.locator('#cang-next').click();
    }
    assert.doesNotMatch(await panel.textContent(), /Unser Fazit →|Statistik:\s*UNODC World Drug Report 2026/);
    await page.locator('#cang-prev').click();
    await panel.waitFor();
    assert.match(await page.locator('.cang-course-toolbar .pill').textContent(), /TAFEL 17 \/ 18/);
    await page.locator('#cang-next').click();
    await panel.waitFor();
    await page.locator('#cang-next').click();
    assert.equal(await page.locator('#cang-quiz-form fieldset').count(), 18);
    await page.locator('#cang-overview').click();

    // Re-render the home screen with all network access disabled.
    await context.setOffline(true);
    await page.locator('.mobile-nav [data-page="home"]').click();
    const img = page.locator('.support-footer img');
    assert.match(await img.getAttribute('src'), /^data:image\/jpeg;base64,/);
    await img.evaluate(image => image.decode());
    assert(await img.evaluate(image => image.naturalWidth > 0));
    console.log('18 embedded CanG panels, app navigation and DHV logo after offline re-render passed.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
