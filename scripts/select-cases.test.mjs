import { test } from 'node:test';
import assert from 'node:assert/strict';
import { selectCases } from './select-cases.mjs';
test('all, subset, normalization and duplicate removal', () => {
  assert.equal(selectCases().ids.length, 5);
  assert.deepEqual(selectCases('w01,W03,W01').ids, ['W01', 'W03']);
  const re = new RegExp(selectCases('W01,W05').grep);
  assert.ok(re.test('W05 recovery rounds REPORT-WEB W05 R1 headed'));
  assert.ok(re.test('REPORT-WEB W01 cross-client'));
  assert.ok(!re.test('REPORT-WEB W02 R1'));
  assert.ok(!re.test('REPORT-WEB W010'));
});
test('invalid selection rejected, never silently runs everything', () => {
  for (const value of ['', 'W06', 'W01,', '.*']) assert.throws(() => selectCases(value));
});
