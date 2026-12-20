const assert = require('node:assert/strict');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.MVA_CHROMIUM || undefined });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const base = new URL(process.env.MVA_TEST_URL || 'http://127.0.0.1:8080');
    // No personal account, external requests or live cloud writes.
    await page.route('**/*', route => new URL(route.request().url()).origin === base.origin ? route.continue() : route.abort());
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(base.href);
    const openEducation = async () => {
      await page.locator('.mobile-nav [data-page="more"]').click();
      await page.locator('.more-grid [data-page="learn"]').click();
    };
    await openEducation();
    await page.locator('[data-edu-book="battery@0.1"]').click();
    let plan = page.locator('[data-edu-plan="battery@0.1"]');
    await plan.locator('[name="goal"]').fill('2027-01-05');
    await plan.locator('[name="exam"]').fill('2027-01-04');
    await plan.locator('[name="time"]').fill('10:30');
    await plan.locator('[name="status"]').selectOption('done');
    await plan.locator('button[type="submit"]').click();
    assert.equal(await page.locator('[data-edu-certificate-course="battery@0.1"]').count(), 0);
    const before = await page.evaluate(() => ({xp:db.game.xp,coins:db.game.coins,entries:JSON.stringify(db.entries)}));
    await plan.locator('[data-course="battery"]').click();
    for (const [i,answer] of [1,2,0].entries()) await page.locator('#modal-root input[name="cq'+i+'"][value="'+answer+'"]').check();
    await page.locator('#modal-save').click();
    const direct = page.locator('[data-edu-certificate-course="battery@0.1"]');
    await direct.waitFor();
    assert.match(await direct.textContent(), /Zertifikat erstellen/);
    const after = await page.evaluate(() => ({xp:db.game.xp,coins:db.game.coins,entries:JSON.stringify(db.entries)}));
    assert.deepEqual(after, {xp:before.xp+30,coins:before.coins+25,entries:before.entries});
    await direct.click();
    const issue = page.locator('[data-edu-certificate-key="battery@0.1"] form');
    await issue.locator('input[name="name"]').fill('MVA Testperson');
    await issue.locator('button[type="submit"]').click();
    const preview = page.locator('#edu-certificate-preview .mva-certificate');
    await preview.waitFor();
    assert.match(await preview.textContent(), /MVA Testperson/);
    assert.match(await preview.textContent(), /Kursversion 0\.1/);
    assert.match(await preview.textContent(), /100%/);
    const educationLogo = preview.locator('[data-edu-logo="education"]');
    await educationLogo.evaluate(img=>img.decode());
    assert(await educationLogo.evaluate(img=>img.naturalWidth>0));
    // The external main logo is deliberately blocked, so the public fallback must be readable.
    await page.waitForFunction(()=>document.querySelector('#edu-certificate-preview .mva-certificate-logos')?.textContent.includes('My Vaping Adventure'));
    await page.evaluate(()=>{window.__testPrintCount=0;window.print=()=>window.__testPrintCount++});
    await page.locator('[data-edu-certificate-key="battery@0.1"] [data-edu-print]').click();
    await page.waitForFunction(()=>window.__testPrintCount===1);
    assert.match(await page.locator('#mva-edu-print-report').textContent(), /MVA Testperson/);
    await page.evaluate(()=>{window.dispatchEvent(new Event('afterprint'))});
    await page.evaluate(()=>localSaveQueue);
    await page.reload();
    await openEducation();
    await page.locator('[data-edu-tab="mine"]').click();
    plan = page.locator('[data-edu-plan="battery@0.1"]');
    assert.equal(await plan.locator('[name="goal"]').inputValue(), '2027-01-05');
    assert.equal(await plan.locator('[name="time"]').inputValue(), '10:30');
    await page.locator('[data-edu-certificate-course="battery@0.1"]').click();
    await preview.waitFor();
    assert.match(await preview.textContent(), /MVA Testperson/);
    assert.equal(await page.evaluate(()=>db.game.education.certificates.length),1);
    assert.deepEqual(errors, []);
    console.log('Education local mobile flow: book, plan, test, direct certificate, print callback and reload passed.');
  } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
