'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const src=fs.readFileSync('community.js','utf8');
const ctx={window:{}};
vm.runInNewContext(src.replace('global.MVACommunity=Object.freeze({','global.MVACommunity=Object.freeze({errText,'),ctx);
const ui=ctx.window.MVACommunity;
const msg=(suffix,lang='de')=>ui.errText(ui.labels(lang),Error('MVA_REQUEST_COOLDOWN'+suffix));
for(const [sec,duration] of [[86400,'24 h'],[86082,'23 h 55 min'],[3601,'1 h 1 min'],[3600,'1 h'],[60,'1 min'],[59,'59 s'],[1,'1 s']]){
 assert.equal(msg(':'+sec),'Eine erneute Anfrage ist in '+duration+' möglich.');
}
for(const bad of ['',':0',':-1',':86401',':10xyz'])assert.equal(msg(bad),ui.labels('de').cooldown);
assert.match(msg(':120','en'),/in 2 min/);
assert.match(msg(':120','fr'),/dans 2 min/);
console.log('Contact cooldown localization and fallback passed');
