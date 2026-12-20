const assert = require('node:assert/strict');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.MVA_CHROMIUM || undefined });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const base = process.env.MVA_TEST_URL || 'http://127.0.0.1:8080';
    await page.route('**/*', route => route.request().url().startsWith(base) ? route.continue() : route.abort());
    await page.goto(base);
    await page.locator('#view').waitFor();
    await page.locator('.mobile-nav [data-page="more"]').click();
    await page.locator('.more-grid [data-page="learn"]').click();
    const course = page.locator('[data-course="nicotine-knowledge"]');
    await course.click();
    assert(await page.locator('#nicotine-prev').isDisabled());
    const pictures = new Set();
    for (let step = 1; step <= 12; step++) {
      assert.equal(await page.locator('.cang-course-toolbar .pill').textContent(), 'Tafel '+step+' von 12');
      const art = page.locator('.nicotine-illustration');
      assert(await art.isVisible());
      pictures.add(await art.innerHTML());
      assert(await page.locator('.nicotine-panel p').textContent());
      await page.locator('#nicotine-next').click();
    }
    assert.equal(pictures.size, 12);
    assert.equal(await page.locator('#nicotine-quiz fieldset').count(), 10);
    await page.locator('#nicotine-prev').click();
    assert.equal(await page.locator('.cang-course-toolbar .pill').textContent(), 'Tafel 12 von 12');
    await page.locator('#nicotine-prev').click();
    assert.equal(await page.locator('.cang-course-toolbar .pill').textContent(), 'Tafel 11 von 12');
    await page.locator('#nicotine-next').click();
    await page.locator('#nicotine-next').click();
    const answers = await page.evaluate(() => window.MVA_ACADEMY_COURSES.getCourses().find(c => c.id === 'nicotine-knowledge').questions.map(q => q[2]));
    for (const [i, answer] of answers.entries()) {
      await page.locator('#nicotine-quiz input[name="cq'+i+'"][value="'+answer+'"]').check();
    }
    await page.locator('#nicotine-quiz button[type="submit"]').click();
    await course.waitFor();
    assert.match(await course.locator('xpath=ancestor::article[1]').textContent(), /100\s*%/);
    await course.click();
    await page.locator('#nicotine-overview').click();
    assert(await course.isVisible());
    assert.deepEqual(errors, []);
    console.log('12 illustrated boards, forward/back, overview, 10-question quiz, result and mobile viewport passed.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
