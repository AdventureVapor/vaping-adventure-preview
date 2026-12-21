const vm = require("node:vm"); const assert=require("node:assert/strict"); const fs=require("node:fs"); const source=fs.readFileSync(require("node:path").join(__dirname, "..", "info-counter.js"),"utf8");
async function run(response, expect) {
  const node={dataset:{},textContent:""}; const since={textContent:""}; const root={lang:"de"}; let calls=0, mutate;
  const ctx=vm.createContext({document:{getElementById:id=>id==='mva-info-counter'?node:since,documentElement:root},MutationObserver:class{constructor(fn){mutate=fn}observe(){}},AbortController,Intl,BigInt,setTimeout,clearTimeout,fetch:async(url,opts)=>{calls++;assert.ok(url.includes("gnnikcsnqhbuvfjowlmo")); assert.equal(opts.credentials,"omit");assert.equal(opts.method,"POST");assert.equal(opts.referrerPolicy,"no-referrer");return response;}});
  vm.runInContext(source,ctx); vm.runInContext(source,ctx);
  await new Promise(resolve=>setImmediate(resolve)); assert.equal(calls,1); assert.equal(node.textContent,expect[0]); assert.equal(since.textContent,'seit 21.12.2026');
  root.lang="en"; mutate(); assert.equal(node.textContent,expect[1]); assert.equal(since.textContent,'since 21 Dec 2026'); root.lang="fr"; mutate(); assert.equal(node.textContent,expect[2]); assert.equal(since.textContent,'depuis le 21/12/2026'); assert.equal(calls,1);
}
(async()=>{ await run({ok:true,json:async()=>({total:"1234"})},["Seitenaufrufe: 1.234","Page views: 1,234","Pages vues: 1\u202f234"]); await run({ok:false},["Seitenaufrufe: zurzeit nicht verfügbar","Page views: currently unavailable","Pages vues: indisponible actuellement"]); console.log("Counter JS: 2 scenarios passed, single increment request, DE/EN/FR, error fallback"); })().catch(e=>{console.error(e);process.exit(1)});
