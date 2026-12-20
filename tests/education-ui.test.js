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
    const row = page.locator('[data-edu-row="battery@0.1"]');
    const cell = field => row.locator('[data-edu-field="'+field+'"]');
    const modal = page.locator('#modal-root .modal');
    const save = async () => {
      await page.locator('#modal-save').click();
      await modal.waitFor({state:'detached'});
    };
    assert.deepEqual(await page.locator('.edu-course-table thead th').allTextContents(),['Kurs','Fortschritt','Kurs fertigstellen bis','Prüfungstermin','Notizen']);
    assert(await page.locator('.edu-course-table-wrap').evaluate(el=>el.scrollWidth>el.clientWidth));
    assert.match(await cell('progress').textContent(), /0\s*%.*0\/4/);
    await cell('goal').click();
    await modal.locator('[name="goal"]').fill('2027-01-05');
    await save();
    await cell('goal').click();
    assert.equal(await modal.locator('[name="goal"]').inputValue(),'2027-01-05');
    await modal.locator('[name="goal"]').fill('2027-01-06');
    await save();
    await cell('exam').click();
    await modal.locator('[name="exam"]').fill('2027-01-04');
    await modal.locator('[name="time"]').fill('10:30');
    await save();
    await cell('notes').click();
    await modal.locator('[name="notes"]').fill('Erste Lernnotiz <Test>');
    await save();
    assert.match(await cell('notes').textContent(),/Erste Lernnotiz <Test>/);
    await cell('notes').click();
    assert.equal(await modal.locator('[name="notes"]').inputValue(),'Erste Lernnotiz <Test>');
    await modal.locator('[name="notes"]').fill('Notiz geändert');
    await save();
    await cell('status').click();
    await modal.locator('[name="status"]').selectOption('done');
    await save();
    assert.equal(await page.locator('[data-edu-certificate-course="battery@0.1"]').count(), 0);

    // Check and uncheck real chapters; update the percentage from the checked count, not the exam.
    await cell('progress').click();
    const checks=modal.locator('[data-edu-chapter]');
    assert.equal(await checks.count(),4);
    assert.match(await modal.locator('.edu-chapter-list').textContent(), /Akkus|Akku/);
    await checks.nth(0).check();
    assert.match(await modal.locator('#edu-progress-preview').textContent(), /25\s*%.*1\/4/);
    await checks.nth(1).check();
    assert.match(await modal.locator('#edu-progress-preview').textContent(), /50\s*%.*2\/4/);
    await checks.nth(2).check();
    await checks.nth(3).check();
    assert.match(await modal.locator('#edu-progress-preview').textContent(), /100\s*%.*4\/4/);
    await checks.nth(2).uncheck();await checks.nth(3).uncheck();
    await save();
    assert.match(await cell('progress').textContent(), /50\s*%.*2\/4/);
    await cell('progress').click();
    assert(await checks.nth(0).isChecked());
    assert(await checks.nth(1).isChecked());
    await checks.nth(1).uncheck();
    await save();
    assert.match(await cell('progress').textContent(), /25\s*%.*1\/4/);

    const before = await page.evaluate(() => ({xp:db.game.xp,coins:db.game.coins,entries:JSON.stringify(db.entries)}));
    await row.locator('[data-course="battery"]').click();
    for (const [i,answer] of [1,2,0].entries()) await page.locator('#modal-root input[name="cq'+i+'"][value="'+answer+'"]').check();
    await page.locator('#modal-save').click();
    const direct = page.locator('[data-edu-certificate-course="battery@0.1"]');
    await direct.waitFor();
    assert.match(await direct.textContent(), /Zertifikat erstellen/);
    assert.match(await cell('progress').textContent(), /25\s*%.*1\/4/);
    assert.match(await row.locator('.edu-exam-result').textContent(), /100%/);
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
    await row.waitFor();
    assert.match(await cell('progress').textContent(), /25\s*%.*1\/4/);
    assert.match(await cell('notes').textContent(), /Notiz geändert/);
    await cell('goal').click();
    assert.equal(await modal.locator('[name="goal"]').inputValue(),'2027-01-06');
    await save();
    await cell('exam').click();
    assert.equal(await modal.locator('[name="exam"]').inputValue(),'2027-01-04');
    assert.equal(await modal.locator('[name="time"]').inputValue(),'10:30');
    await save();
    await direct.click();
    await preview.waitFor();
    assert.match(await preview.textContent(), /MVA Testperson/);
    assert.equal(await page.evaluate(()=>db.game.education.certificates.length),1);

    // Old booking with no chapter outline remains intact and shows an empty checklist for the actual course.
    await page.evaluate(()=>{
      const old={courseId:'clean',version:'0.1',title:'Reinigung & Pflege',goal:'2027-03-01',exam:'',time:'',status:'open'};
      educationWrite('clean@0.1',old);
      educationView='mine';render();
    });
    const oldRow=page.locator('[data-edu-row="clean@0.1"]');
    assert.match(await oldRow.locator('[data-edu-field="progress"]').textContent(),/0\s*%.*0\/3/);
    await oldRow.locator('[data-edu-field="progress"]').click();
    assert.equal(await modal.locator('[data-edu-chapter]').count(),3);
    await modal.locator('[data-edu-chapter]').first().check();
    await save();
    assert.match(await oldRow.locator('[data-edu-field="progress"]').textContent(), /33,3\s*%.*1\/3/);
    assert.equal(await page.evaluate(()=>educationBookings()['clean@0.1'].goal),'2027-03-01');
    assert.deepEqual(errors, []);
    console.log('Education local mobile flow: five-column table, goal/exam/notes editing, chapter percentages, legacy booking, exam, certificate, print callback and reload passed.');
  } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
