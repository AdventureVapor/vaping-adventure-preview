const assert = require('node:assert/strict');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.MVA_CHROMIUM || undefined });
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const base = new URL(process.env.MVA_TEST_URL || 'http://127.0.0.1:8080');
    await page.route('**/*', route =>
      new URL(route.request().url()).origin === base.origin ? route.continue() : route.abort()
    );
    await page.goto(base.href);
    await page.locator('.mobile-nav [data-page="more"]').click();
    await page.locator('.more-grid [data-page="learn"]').click();
    const course = page.locator('[data-course="liquid-calculator"]');
    await course.click();
    assert(await page.locator('[data-liquid-action="prev"]').isDisabled());

    // Once loaded, the course and calculator work with the network disabled.
    await context.setOffline(true);
    await page.locator('[data-liquid-action="calculator"]').click();
    const form = page.locator('#liquid-calc-form');
    await form.locator('[name="total"]').fill('62,5');
    assert.match(await form.locator('output').textContent(), /Teil A: 7,5 ml.*Teil B: 55 ml.*Gesamt: 62,5 ml/);
    await form.locator('[name="percent"]').fill('101');
    assert.match(await form.locator('output').textContent(), /0 bis 100/);
    await form.locator('[name="mode"]').selectOption('ratio');
    await form.locator('[name="total"]').fill('50');
    assert.match(await form.locator('output').textContent(), /Teil A: 20 ml.*Teil B: 30 ml/);
    await form.locator('[name="a"]').fill('0');
    await form.locator('[name="b"]').fill('0');
    assert.match(await form.locator('output').textContent(), /größer als 0/);
    await page.locator('[data-liquid-action="reset"]').click();
    assert.match(await form.locator('output').textContent(), /Teil A: 6 ml.*Teil B: 44 ml/);
    await page.locator('[data-liquid-action="return"]').click();
    const titles = new Set();
    for (let i=1;i<=12;i++) {
      assert.equal(await page.locator('.liquid-toolbar .pill').textContent(), 'Tafel '+i+' von 12');
      titles.add(await page.locator('#liquid-heading').textContent());
      await page.locator('[data-liquid-action="next"]').click();
    }
    assert.equal(titles.size,12);
    const quiz = page.locator('#liquid-quiz-form');
    assert.equal(await quiz.locator('fieldset').count(),15);
    const answers = await page.evaluate(() => MVA_LIQUID_LEARNING.course.questions.map(q=>q[2]));
    const choice = (i,value) => quiz.locator('input[name="lq'+i+'"][value="'+value+'"]');
    await choice(0,answers[0]).check();
    await page.locator('[data-liquid-action="calculator"]').click();
    await page.locator('[data-liquid-action="return"]').click();
    assert(await choice(0,answers[0]).isChecked());
    for (const [i,answer] of answers.entries()) await choice(i,answer).check();
    await quiz.locator('[type="submit"]').click();
    await course.waitFor();
    assert.match(await course.locator('xpath=ancestor::article[1]').textContent(), /100\s*%/);
    assert.deepEqual(errors,[]);
    console.log('Mobile Liquid course: 12 boards, both calculator modes, offline operation and 15-question quiz passed.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
