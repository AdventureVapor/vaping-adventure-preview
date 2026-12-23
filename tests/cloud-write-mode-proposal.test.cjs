"use strict";
// Proposal-level model only: no SQL, network, actual users or storage.
const assert = require("node:assert/strict");
const values = [undefined, false, true, "true", null, 1];
function writeMode(preview, blocked) {
  const valid = value => value === undefined || typeof value === "boolean";
  if (!valid(preview) || !valid(blocked)) return "stop";
  if (preview === true && blocked === true) return "groups";
  if (preview !== true && blocked !== true) return "legacy";
  return "stop";
}
const expected = [
  ["legacy","legacy","stop","stop","stop","stop"],
  ["legacy","legacy","stop","stop","stop","stop"],
  ["stop","stop","groups","stop","stop","stop"],
  ["stop","stop","stop","stop","stop","stop"],
  ["stop","stop","stop","stop","stop","stop"],
  ["stop","stop","stop","stop","stop","stop"]
];
for (const [i,p] of values.entries()) for (const [j,l] of values.entries()) {
  assert.equal(writeMode(p,l), expected[i][j], "state pair "+i+":"+j);
}
function transition(state, from, to, checksPass) {
  if (writeMode(state.preview,state.blocked) !== from || !checksPass) return {...state};
  if (from === "legacy" && to === "groups") return {preview:true,blocked:true};
  if (from === "groups" && to === "legacy") return {preview:false,blocked:false};
  throw Error("Unsupported transition");
}
const scenarios = [
  [{}, "legacy", "groups", true, "groups"],
  [{}, "legacy", "groups", false, "legacy"],
  [{preview:true,blocked:true}, "groups", "legacy", true, "legacy"],
  [{preview:true,blocked:true}, "groups", "legacy", false, "groups"],
  [{preview:true,blocked:false}, "legacy", "groups", true, "stop"],
  [{preview:false,blocked:true}, "groups", "legacy", true, "stop"]
];
for (const [state,from,to,pass,expectedMode] of scenarios) {
  const before = {...state};
  const result = transition(state,from,to,pass);
  assert.deepEqual(state,before);
  assert.equal(writeMode(result.preview,result.blocked),expectedMode);
  if (!pass || expectedMode === "stop") assert.deepEqual(result,before);
}
console.log("36 marker combinations and 6 model transitions passed; not a DB test.");
