// Run with node --test tests/legal-release.test.cjs
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = file => fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const window = {};
vm.runInNewContext(read('legal-translations.js'), {window});
const data = window.MVA_LEGAL_TRANSLATIONS;
const index = read('index.html');

// Match the version check in app-legal.js on the exact German markup.
function fingerprint(value) {
  let h = 2166136261;
  for (let i=0; i<value.length; i++) h = Math.imul(h ^ value.charCodeAt(i),16777619);
  return (h >>> 0).toString(16);
}

for (const key of ['impressum','datenschutz','datensicherheit','agb']) {
  const main = read(key+'.html').match(/<main\b[\s\S]*?<\/main>/)?.[0];
  test(key+' DE', () => {
    assert.ok(index.includes('href="?page='+key+'"'));
    assert.match(main, /<main\b[^>]*id="main"/);
    assert.match(main, /<h1\b/);
    assert.equal(fingerprint(main),data.hashes[key],'Review translations after German source change');
  });
  for (const lang of ['en','fr']) test(key+' '+lang, () => {
    const sections = data[lang][key];
    assert.equal(sections.length, main.match(/<section\b/g).length);
    for (const section of sections) {
      assert.ok(Array.isArray(section) && section.some(s => typeof s === 'string' && s.trim()));
    }
  });
}
