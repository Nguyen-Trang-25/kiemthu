// Synthetic harness checks. These are NOT product acceptance evidence.
import {test,expect} from '../../tests/evidence-fixture.mjs';
import {writeFile} from 'node:fs/promises';
test('REPORT-WEB W01 synthetic contract',async()=>{
  await writeFile(test.info().outputPath('w01-execution.json'),JSON.stringify({tripId:'synthetic-trip',memberId:'synthetic-member',pendingObserved:true,acceptedObserved:true,persistenceObserved:true}));
  expect(2+2).toBe(4);
});
test('REPORT-WEB W02 R1 synthetic failure',async()=>{expect('actual').toBe('expected');});
test('REPORT-WEB W03 R1 synthetic skip',async()=>{test.skip(true,'Synthetic device unavailable');});
test('REPORT-WEB W04 synthetic timeout',async()=>{test.setTimeout(200);await new Promise(()=>{});});
test('REPORT-WEB W05 R1 synthetic retry',async()=>{
  const p={tripId:'synthetic-trip',status:'OPEN',balance:'500000',contributions:[{id:'c',status:'CONFIRMED',amount:'500000'}],ledger:[{id:'l',direction:'IN',amount:'500000',contribution:'c'}]};
  for (const name of ['confirmed-two','replay-no-duplicate']) await writeFile(test.info().outputPath(`W05-R1-${name}.json`),JSON.stringify(p));
  await writeFile(test.info().outputPath('W05-R1-replay-result.json'),JSON.stringify({status:200,ledgerIdsBefore:['l'],ledgerIdsAfter:['l'],balanceBefore:'500000',balanceAfter:'500000'}));
  expect(test.info().retry).toBe(1);
});
