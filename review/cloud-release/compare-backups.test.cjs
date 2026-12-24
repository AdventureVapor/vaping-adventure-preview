/* True encrypted package fixtures from the tested export tool; no network or private files. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const {fixture,params,url,apiKey}=require("./double-export.test.cjs");
vm.runInThisContext(fs.readFileSync(path.join(__dirname,"compare-backups.js"),"utf8"));
async function pair(){
 const f=await fixture();
 // Keep the three other groups identical, change exactly the four target groups.
 await f.replaceGroup("devices",f.legacy.devices);
 await f.replaceGroup("photos",f.legacy.photos);
 await f.replaceGroup("entries",[{id:"old",notes:"private changed note <script>window.injected=true</script>"},{id:"new",notes:"private new note"}]);
 await f.replaceGroup("game",{xp:8,coins:4,quests:["private quest"],courses:{one:{passed:true}}});
 await f.replaceGroup("controlledVaping",{step2Reflection:{private:"private reflection"}});
 await f.replaceGroup("settings",{language:"fr",privateKey:"private setting"});
 const s=window.MVADoubleExport.create({url,apiKey,fetcher:f.fetcher});
 const result=await s.prepare(params);s.close();return {result,f};
}
const compare=out=>window.MVABackupComparison.compare({legacyFile:out.legacyFile,groupFile:out.groupFile,passphrase:params.passphrase});
if(require.main===module)(async()=>{
 const {result}=await pair();const c=await compare(result);
 assert.deepEqual(c.summary.matching,["devices","strains","photos"]);assert.deepEqual(c.summary.different,["entries","game","controlledVaping","settings"]);
 assert.deepEqual(c.summary.focus.entries,{legacyPresent:true,groupsPresent:true,legacyTotal:1,groupsTotal:2,legacyOnly:0,groupsOnly:1,changed:1,equal:0,commonOrderChanged:false,identityAmbiguous:false});
 assert.deepEqual(c.summary.focus.game.xp,[5,8]);assert.deepEqual(c.summary.focus.game.coins,[null,4]);assert.deepEqual(c.summary.focus.game.quests,[null,1]);assert.deepEqual(c.summary.focus.game.courses,[null,1]);
 assert.equal(c.summary.focus.controlledVaping.groupsOnly,1);assert.equal(c.summary.focus.settings.changed,1);assert.equal(c.summary.focus.settings.groupsOnly,1);
 assert.ok(c.details.entries.changed[0].groups.notes.includes("private changed note"));assert.ok(!JSON.stringify(c.summary).includes("private"));assert.ok(!JSON.stringify(c.summary).includes("a0000000"));
 assert.deepEqual(c.summary.matching,result.report.matching);
 await assert.rejects(compare({legacyFile:result.groupFile,groupFile:result.legacyFile}));
 const tamper=JSON.parse(result.groupFile),buf=Buffer.from(tamper.ciphertext,"base64");buf[0]^=1;tamper.ciphertext=buf.toString("base64");
 await assert.rejects(compare({...result,groupFile:JSON.stringify(tamper)}));
 await assert.rejects(window.MVABackupComparison.compare({...result,passphrase:"a deliberately wrong passphrase"}));
 const other=await pair();await assert.rejects(compare({...result,groupFile:other.result.groupFile}));
 const f=await fixture(1);await f.replaceGroup("entries",[{id:"dup"},{id:"dup"}]);const session=window.MVADoubleExport.create({url,apiKey,fetcher:f.fetcher});const dup=await session.prepare(params);session.close();const d=await compare(dup);assert.equal(d.summary.focus.entries.identityAmbiguous,true);
 console.log("PASS real export format: 4 target groups, entry ID/change/addition summary, XP/coins/quests/courses, CV/settings field counts, no private text in summary; swapped/tampered files, wrong passphrase, different pair, duplicate entry IDs rejected/flagged; v1/v2.");
})().catch(e=>{console.error(e);process.exitCode=1});
module.exports={pair,params};
