const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const app = fs.readFileSync(path.join(__dirname, '../app.js'), 'utf8');
const block = app.slice(app.indexOf('/* MVA Education:'), app.indexOf('const nicotineIllustrations='));
assert(block.startsWith('/* MVA Education:') && block.includes('function saveCourseScore'));
let sequence = 0, writes = 0, renderCount = 0;
const context = vm.createContext({
  window: { MVA_LOCALES: {getLanguage: () => 'de'} },
  db: { entries: [{id: 'unchanged-entry'}], devices: [], photos: [], strains: [],
    game: {xp: 5, coins: 3, quests: ['unchanged-quest'], courses: {}} },
  localeText: x => x, courseTitle: c => c.title, courseLessons: c => c.lessons,
  esc: x => String(x ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
  now: () => '2026-12-20', id: () => 'test-attempt-'+(++sequence),
  toast: () => {}, put: () => writes++, render: () => renderCount++
});
vm.runInContext(block, context);
const run = code => vm.runInContext(code, context);
const json = x => JSON.parse(JSON.stringify(x));
run(`const testCourse={id:'battery',title:'Akkusicherheit',lessons:['Sicherheit'],xp:30,coins:25};
educationWrite(educationBookingKey(testCourse),{courseId:'battery',version:'0.1',title:testCourse.title,goal:'2027-01-05',exam:'2027-01-04',time:'10:30',status:'done'});`);
assert.equal(writes, 1);
assert.equal(run('educationEligibleAttempts(educationAttempts()).length'), 0, 'Manual learning completion is not an exam');
assert.doesNotMatch(run('educationHistoryMarkup(educationBookings()["battery@0.1"])'), /data-edu-certificate-course/);
run('saveCourseScore(testCourse, 79, 100)');
assert.equal(run('educationResult(testCourse).passed'), false);
assert.equal(context.db.game.xp, 5);
assert.equal(context.db.game.coins, 3);
assert.equal(run('educationEligibleAttempts(educationAttempts()).length'), 0);
run('saveCourseScore(testCourse, 159, 200)'); // 79.5% rounds to 80%, but must not pass.
assert.equal(run('educationResult(testCourse).passed'), false);
assert.equal(run('educationAttempts().at(-1).score'), 80);
run('saveCourseScore(testCourse, 4, 5)');
assert.equal(run('educationResult(testCourse).passed'), true);
assert.equal(context.db.game.xp, 35);
assert.equal(context.db.game.coins, 28);
assert.equal(run('educationBookings()["battery@0.1"].exam'), '2027-01-04');
assert.equal(run('educationBookings()["battery@0.1"].time'), '10:30');
assert.match(run('educationHistoryMarkup(educationBookings()["battery@0.1"])'), /Zertifikat erstellen/);
run('saveCourseScore(testCourse, 5, 5)');
assert.equal(context.db.game.xp, 35);
assert.equal(context.db.game.coins, 28);
assert.equal(run('educationResult(testCourse).score'), 100);
assert.equal(run('educationEligibleAttempts(educationAttempts()).length'), 1);
assert.equal(run('educationIssueRecord(db.game,educationAttempts()[0].id,"Test Person","2026-12-20")===db.game'), true);
assert.equal(run('educationIssueRecord(db.game,educationEligibleAttempts(educationAttempts())[0].id,"   ","2026-12-20")===db.game'), true);
run('db.game=educationIssueRecord(db.game,educationEligibleAttempts(educationAttempts())[0].id," Test <Person> ","2026-12-20T12:00:00Z")');
const cert = json(run('educationCertificates()[0]'));
assert.equal(cert.name, 'Test <Person>');
assert.equal(cert.version, '0.1');
assert.equal(cert.examDate, '2026-12-20');
assert.equal(cert.sourceRevision, 'dd90e5d85a83c631353d9beee054acec0d9b6a46');
assert.equal(cert.description, 'Sicherheit');
assert.equal(cert.score, 80); // first passed attempt, not a later retake
assert.equal(run('educationIssueRecord(db.game,educationEligibleAttempts(educationAttempts())[0].id,"Andere Person","2026-12-20")===db.game'), true);
assert.match(run('educationHistoryMarkup(educationBookings()["battery@0.1"])'), /Urkunde anzeigen/);
const markup = run('educationCertificateMarkup(educationCertificates()[0])');
assert.match(markup, /data-edu-logo="main"/);
assert.match(markup, /data-edu-logo="education"/);
assert.match(markup, /Test &lt;Person&gt;/);
assert.doesNotMatch(markup, /Test <Person>/);
assert.equal(run('educationIssueRecord(db.game,educationAttempts().at(-1).id,"Test Person","2026-12-20")===db.game'), true);
assert.equal(run('educationApplyAttempt(db.game,educationAttempts()[0],{xp:30,coins:25})===db.game'), true);

// A previously rewarded legacy course is not rewarded again, but a real new test permits a versioned record.
run('db.game.courses.legacy={passed:true,score:100}; saveCourseScore({id:"legacy",title:"Legacy",lessons:[],xp:99,coins:99},1,1)');
assert.equal(context.db.game.xp, 35);
assert.equal(context.db.game.coins, 28);
assert.equal(run('educationEligibleAttempts(educationAttempts()).length'), 2);
// An unpublished version must not be assigned an archived source or rewarded. Version 0.2 is now published.
const prior = JSON.stringify(context.db.game);
run('saveCourseScore({...testCourse,version:"99.99"},1,1)');
assert.equal(JSON.stringify(context.db.game), prior);
assert.equal(context.db.entries[0].id, 'unchanged-entry');
assert.deepEqual(context.db.game.quests, ['unchanged-quest']);

// Version-bound chapter checklist, including empty legacy data, exact fractions, and invalid/duplicate indexes.
run(`const progressCourse={id:'planner',title:'Kursplanung',lessons:['Erstes Kapitel','Zweites Kapitel','Drittes Kapitel','Viertes Kapitel'],xp:10,coins:5};
const planner=educationNewBooking(progressCourse,'2026-12-20');
educationWrite(educationBookingKey(progressCourse),planner);`);
assert.equal(run('educationProgress(planner,planner.chapterOutline).percent'),0);
assert.deepEqual(json(run('educationProgress({completedChapters:[0,1,1,-1,4,0.5,"2"]},planner.chapterOutline)')),{total:4,count:2,completed:[0,1],percent:50});
assert.equal(run('educationProgress({completedChapters:[0]}, {titles:["A","B","C"]}).percent'),1/3*100);
assert.equal(run('educationProgress({completedChapters:[0,1,2,3]},planner.chapterOutline).percent'),100);
assert.equal(run('educationProgress({},null).percent'),0);
assert.equal(run('educationOutlineForRecord({courseId:"planner",version:"0.2"},progressCourse)'),null);
assert.equal(run('educationOutlineForRecord({courseId:"planner",version:"0.1"},progressCourse).titles.length'),4);
assert.equal(run('educationOutlineForRecord(planner,{...progressCourse,lessons:["different"]}).titles.length'),4,'Keep the booked outline even if a translated edition has another length');
assert.equal(run('educationChapterOutline({...progressCourse,richLessons:[{title:"Rich A"},{title:"Rich B"}]}).titles.length'),2);
assert.equal(run('educationChapterOutline({id:"liquid-calculator",liquidBoards:true,lessons:["Tafel – Text"]}).titles[0]'),'Tafel');
run('educationEditValue("planner@0.1","notes",db,{notes:"Lernnotiz",goal:"2027-02-01"},planner.chapterOutline)');
run('educationEditValue("planner@0.1","progress",db,{completedChapters:[0,2]},planner.chapterOutline)');
assert.equal(run('educationEditValue("planner@0.1","notes",{},{notes:"falscher Nutzer"},planner.chapterOutline)'),false);
assert.equal(run('educationProgress(educationBookings()["planner@0.1"],planner.chapterOutline).percent'),50);
run('saveCourseScore(progressCourse,1,1)');
assert.equal(run('educationProgress(educationBookings()["planner@0.1"],planner.chapterOutline).percent'),50,'Passing the exam must not mark chapters complete');
assert.equal(run('educationBookings()["planner@0.1"].notes'),'Lernnotiz');
assert.equal(run('educationBookings()["planner@0.1"].goal'),'2027-02-01');
assert.equal(run('educationBookings()["planner@0.1"].status'),'open');
assert.equal(run('educationCertificates()[0].name'),'Test <Person>');
assert.equal(context.db.entries[0].id,'unchanged-entry');

// Date-only calendar countdowns (even on DST changes and year boundaries).
assert.equal(run('educationCountdownText("goal","2026-12-21")'),'Noch 1 Tag zum Lernen');
assert.equal(run('educationCountdownText("goal","2026-12-23")'),'Noch 3 Tage zum Lernen');
assert.equal(run('educationCountdownText("exam","2026-12-22")'),'Noch 2 Tage bis zur Prüfung');
assert.equal(run('educationCountdownText("exam","2026-12-20")'),'Prüfung heute');
assert.equal(run('educationCountdownText("goal","2026-12-20")'),'Lernziel heute');
assert.equal(run('educationCountdownText("goal","2026-12-19")'),'Lernziel vor 1 Tag');
assert.equal(run('educationCountdownText("exam","2026-12-18")'),'Prüfungstermin vor 2 Tagen');
assert.equal(run('educationCountdownText("exam","2027-01-01","2026-12-31")'),'Noch 1 Tag bis zur Prüfung');
assert.equal(run('educationCountdownText("exam","2027-03-29","2027-03-28")'),'Noch 1 Tag bis zur Prüfung');
assert.equal(run('educationCountdownText("exam","2028-03-01","2028-02-28")'),'Noch 2 Tage bis zur Prüfung');
assert.equal(run('educationCountdownText("exam","2027-02-30")'),'');
assert.equal(run('educationCountdownText("goal","")'),'');
assert.equal(run('educationCountdownText("goal","2026-12-22","2026-12-20","en")'),'2 days left to study');
assert.equal(run('educationCountdownText("exam","2026-12-21","2026-12-20","fr")'),'Encore 1 jour avant l’examen');
assert.match(run('educationCountdownMarkup("exam","2026-12-22")'),/Noch 2 Tage bis zur Prüfung/);

// The existing seven-group storage codec must carry bookings, attempts, certificates intact.
vm.runInContext(fs.readFileSync(path.join(__dirname,'../cloud-migration-codec.js'),'utf8'), context);
const roundtrip = json(run('window.MVACloudMigrationCodec.join(window.MVACloudMigrationCodec.split(db))'));
assert.deepEqual(roundtrip.game, json(context.db.game));
assert.deepEqual(roundtrip.entries, context.db.entries);
assert.equal(renderCount, 6);
console.log('Education: booking, exact pass threshold, XP/coins, legacy protection, certificate identity, archive, escaping, and cloud codec roundtrip passed.');
