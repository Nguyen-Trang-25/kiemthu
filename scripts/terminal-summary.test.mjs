import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatSummary } from './terminal-summary.mjs';

const options = { cases: ['W02'], harnessCode: 0, reportCode: 0, resultsPath: 'results.json' };
test('Report exit 2 means exported with dossier warnings, not export failure', () => {
  const text = formatSummary(undefined, { ...options, reportCode: 2 });
  assert.match(text, /Xuất báo cáo: OK — có cảnh báo/);
  assert.doesNotMatch(text, /Xuất báo cáo: LỖI/);
});
const reportFor = test => ({ suites: [{ suites: [{ specs: [{ title: 'REPORT-WEB W02 R1', tests: [test] }] }] }] });

test('nested passing test and report failure are shown separately', () => {
  const text = formatSummary(reportFor({ status: 'expected', results: [{ status: 'passed', duration: 1200 }] }), { ...options, reportCode: 1 });
  assert.match(text, /\[PASS\] W02/);
  assert.match(text, /1.2s/);
  assert.match(text, /Xuất báo cáo: LỖI/);
  assert.match(text, /1 PASS \| 0 FAIL/);
});

test('flaky retries counted once and ANSI stripped from short errors', () => {
  const text = formatSummary(reportFor({ status: 'flaky', results: [
    { status: 'failed', duration: 1000, errors: [{ message: '\x1b[31mTimeout\x1b[0m\nstack details' }] },
    { status: 'passed', duration: 2000 },
  ] }), options);
  assert.match(text, /\[FLAKY\].*3.0s.*2 lần chạy/);
  assert.match(text, /Lỗi: Timeout/);
  assert.doesNotMatch(text, /\x1b|stack details/);
  assert.match(text, /Tổng: 1 test/);
});

test('failure, skip, unexecuted and expected failure are distinct', () => {
  for (const [item, label] of [
    [{ status: 'unexpected', results: [{ status: 'timedOut' }] }, 'FAIL'],
    [{ status: 'skipped', results: [] }, 'SKIP'],
    [{ results: [] }, 'NOT RUN'],
    [{ status: 'expected', expectedStatus: 'failed', results: [{ status: 'failed' }] }, 'PASS'],
  ]) assert.ok(formatSummary(reportFor(item), options).includes(`[${label}]`));
});

test('missing report never reports selected cases as passed', () => {
  const text = formatSummary(undefined, { ...options, readError: 'ENOENT' });
  assert.match(text, /Không đọc được.*ENOENT/);
  assert.match(text, /\[CHƯA CÓ KẾT QUẢ\] W02/);
  assert.match(text, /0 PASS/);
});
