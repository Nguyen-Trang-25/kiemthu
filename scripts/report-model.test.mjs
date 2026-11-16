import test from 'node:test';
import assert from 'node:assert/strict';
import {buildRecords} from './report-model.mjs';
const manifest = {runId:'20261117000000-1234abcd',round:1,runtime:'preview',cases:['W01'],resultsPath:'results.json'};
function fixture(status = 'passed', retry = 0, change = {}) {
  const b = {runId:manifest.runId,caseId:'W01',round:1,retry,testId:'id',issues:[],files:{'w01-execution.json':{
    tripId:'trip',memberId:'member',pendingObserved:true,acceptedObserved:true,persistenceObserved:true}},...change};
  return {retry,status,startTime:'2026-11-17T01:00:00Z',duration:50,errors:status==='failed'?[{message:'assertion failed'}]:[],attachments:[{name:'business-evidence',body:Buffer.from(JSON.stringify(b)).toString('base64')}]};
}
const result = attempts => ({config:{metadata:manifest},suites:[{specs:[{id:'id',title:'REPORT-WEB W01',tests:[{results:attempts}]}]}]});
for (const [raw,label] of Object.entries({passed:'Passed',failed:'Failed',skipped:'Not Run',timedOut:'Failed',interrupted:'Failed'})) {
  test(`Playwright ${raw} -> ${label}`,()=>assert.equal(buildRecords(result([fixture(raw)]),manifest)[0].status,label));
}
for (const change of [{runId:'old'},{round:2},{retry:2},{caseId:'W05'},{testId:'other'},{files:{}},{files:{'w01-execution.json':{tripId:'trip'}}}]) {
  test('bad evidence never changes Passed: '+JSON.stringify(change),()=>{
    const r=buildRecords(result([fixture('passed',0,change)]),manifest)[0];
    assert.equal(r.status,'Passed'); assert.equal(r.actual,''); assert.ok(r.issues.length);
  });
}
test('retry history is retained and uses only final attempt evidence',()=>{
  const r=buildRecords(result([fixture('failed'),fixture('passed',1)]),manifest)[0];
  assert.equal(r.attempts.length,2); assert.match(r.retryNote,/lần thử lại 1/); assert.match(r.attempts[0].errors[0],/assertion/);
});
test('manifest mismatch refuses report',()=>assert.throws(()=>buildRecords(result([fixture()]),{...manifest,runId:'20261117000000-00000000'}),/identity/));
test('missing results is explicitly not run',()=>{
  const r=buildRecords(null,manifest,{error:'Docker unavailable'})[0];
  assert.equal(r.rawStatus,null);assert.equal(r.status,'Not Run');assert.match(r.errors[0],/Docker/);
});
test('skip reason is retained',()=>{
  const j=result([fixture('skipped')]);j.suites[0].specs[0].tests[0].annotations=[{type:'skip',description:'device offline'}];
  assert.match(buildRecords(j,manifest)[0].errors.join(),/device offline/);
});
test('ambiguous result is rejected',()=>{
  const j=result([fixture()]);j.suites[0].specs.push(j.suites[0].specs[0]);assert.throws(()=>buildRecords(j,manifest),/Ambiguous/);
});
