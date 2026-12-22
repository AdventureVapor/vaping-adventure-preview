const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const source = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");
const extract = (start, end) => {
  const i = source.indexOf(start), j = source.indexOf(end, i);
  assert.ok(i >= 0 && j > i, "source anchors missing");
  return source.slice(i, j);
};
const gates = extract("function isPreviewRuntimeAccount(user)", "const cloudRecoveryKey=");
const media = extract("async function cloudStorageFetch(", "function isCloudMediaReference(");
const session = (userId, token) => ({ userId, token, refreshToken: token + "-refresh" });
const response = (status, data = {}) => ({ status, ok: status >= 200 && status < 300, json: async () => data });
const refreshed = token => response(200, { access_token: token, refresh_token: token + "-refresh" });
const deferred = () => { let resolve; const promise = new Promise(r => resolve = r); return { promise, resolve }; };
function harness(handler) {
  const calls = [], disposals = [];
  const window = {
    MVAEncryptedMedia: { create: config => config },
    MVACloudMediaResolver: { create: ({ media }) => ({ media, dispose: () => disposals.push(media) }) }
  };
  const make = new Function("timedCloudFetch", "cloudConfig", "window", `
    let cloudSession=null,cloudKey=null,cloudMediaAccess=null,storageMode='cloud';
    ${media}
    return {fetch:cloudStorageFetch,resolver:createCloudMediaResolver,set(s,k='key',mode='cloud'){cloudSession=s;cloudKey=k;storageMode=mode}};
  `);
  const api = make(async (url, opts) => { calls.push({url, opts}); return handler(url, opts, calls.length); },
    () => ({ url: "https://example.invalid", apiKey: "test-public-key" }), window);
  return { api, calls, disposals };
}
async function run() {
  let gateCases = 0;
  for (const [origin, pathname, isPreview] of [
    ["https://adventurevapor.github.io", "/vaping-adventure-preview/", true],
    ["https://adventurevapor.github.io", "/vaping-adventure/", false],
    ["https://example.invalid", "/vaping-adventure-preview/", false],
    ["http://localhost:8080", "/vaping-adventure-preview/", false]
  ]) for (const p of [false,true]) for (const b of [false,true]) {
    const gate = new Function("location", "localeText", gates + ";return {isPreviewRuntimeAccount,isLegacyCloudWriteBlocked,requireCompatibleCloudStorage};")({origin,pathname}, x=>x);
    const user = {app_metadata:{mva_preview_runtime:p,mva_legacy_writes_blocked:b}};
    const runtime = gate.isPreviewRuntimeAccount(user), blocked = gate.isLegacyCloudWriteBlocked(user);
    assert.equal(runtime,isPreview&&p);assert.equal(blocked,b);
    if(b&&!runtime) assert.throws(()=>gate.requireCompatibleCloudStorage(blocked,runtime));
    else assert.doesNotThrow(()=>gate.requireCompatibleCloudStorage(blocked,runtime));
    gateCases++;
  }
  // Existing behavior: a split marker still selects grouped mode in Preview.
  // This matrix documents the current state; server-side atomic marker transition needs separate QA.
  let tests = 0;
  {
    const h=harness(()=>response(200));const a=session("a","A");h.api.set(a);
    await h.api.fetch("bucket/a/file",{headers:{Authorization:"wrong",apikey:"wrong"}});
    assert.equal(h.calls[0].opts.headers.Authorization,"Bearer A");
    assert.equal(h.calls[0].opts.headers.apikey,"test-public-key");tests++;
  }
  {
    const h=harness((_,__,n)=>n===1?response(401):n===2?refreshed("A2"):response(200));
    const a=session("a","A");h.api.set(a);await h.api.fetch("bucket/a/file");
    assert.equal(h.calls.length,3);assert.equal(a.token,"A2");assert.equal(h.calls[2].opts.headers.Authorization,"Bearer A2");tests++;
  }
  {
    const d=deferred(),h=harness(()=>d.promise);const a=session("a","A"),b=session("b","B");h.api.set(a);
    const p=h.api.fetch("bucket/a/file");h.api.set(b);d.resolve(response(401));
    await assert.rejects(p,/Konto gewechselt/);assert.equal(h.calls.length,1);assert.equal(b.token,"B");tests++;
  }
  {
    const ready=deferred(),d=deferred(),h=harness((_,__,n)=>{if(n===1)return response(401);ready.resolve();return d.promise;});
    const a=session("a","A"),b=session("b","B");h.api.set(a);const p=h.api.fetch("bucket/a/file");
    await ready.promise;h.api.set(b);d.resolve(refreshed("A2"));await assert.rejects(p,/Konto gewechselt/);
    assert.equal(a.token,"A");assert.equal(b.token,"B");assert.equal(h.calls.length,2);tests++;
  }
  {
    const ready=deferred(),d=deferred(),h=harness((_,__,n)=>n===1?response(401):({ok:true,json:()=>{ready.resolve();return d.promise;}}));
    const a=session("a","A"),b=session("b","B");h.api.set(a);const p=h.api.fetch("bucket/a/file");
    await ready.promise;h.api.set(b);d.resolve({access_token:"A2",refresh_token:"A2-refresh"});await assert.rejects(p,/Konto gewechselt/);
    assert.equal(b.token,"B");assert.equal(h.calls.length,2);tests++;
  }
  {
    const h=harness(()=>response(200));const a=session("a","A"),b=session("b","B");h.api.set(a);
    const old=h.api.resolver();h.api.set(b);
    await assert.rejects(old.media.request("bucket/a/file"),/Konto oder Schlüssel gewechselt/);
    assert.equal(h.calls.length,0);assert.notEqual(h.api.resolver(),old);assert.equal(h.disposals.length,1);tests++;
  }
  {
    const ready=deferred(),d=deferred(),h=harness((_,__,n)=>{if(n===1)return response(401);if(n===2){ready.resolve();return d.promise;}return response(200);});
    const a=session("a","A");h.api.set(a);const p=h.api.fetch("bucket/a/file");
    await ready.promise;a.token="A-new";a.refreshToken="A-new-refresh";d.resolve(refreshed("A-stale"));await p;
    assert.equal(a.token,"A-new");assert.equal(h.calls[2].opts.headers.Authorization,"Bearer A-new");tests++;
  }
  {
    const h=harness(()=>response(200));h.api.set(null);await assert.rejects(h.api.fetch("bucket/a/file"),/Anmeldung beendet/);
    assert.equal(h.calls.length,0);tests++;
  }
  {
    const d=deferred(),h=harness(()=>d.promise);const a=session("a","A");h.api.set(a,"key-original");
    const old=h.api.resolver(),p=old.media.request("bucket/a/file");h.api.set(a,"key-new");d.resolve(response(200));
    await assert.rejects(p,/Schlüssel gewechselt/);assert.equal(h.calls.length,1);tests++;
  }
  {
    const h=harness(()=>response(200));const a=session("a","A"),b=session("a","A-after-login");h.api.set(a);
    const old=h.api.resolver();assert.equal(h.api.resolver(),old);h.api.set(b);
    assert.notEqual(h.api.resolver(),old);assert.equal(h.disposals.length,1);tests++;
  }
  console.log(`Cloud release gate: ${gateCases} observed client cases; media session guard: ${tests}/${tests} passed. Synthetic only, no network/DB calls.`);
}
run().catch(error=>{console.error(error);process.exitCode=1;});
