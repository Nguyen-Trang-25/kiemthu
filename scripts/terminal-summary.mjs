import { readFile } from 'node:fs/promises';
import { stripVTControlCharacters } from 'node:util';

const labels = {
  W01: 'Lời mời Web–Android',
  W02: 'Xung đột chỉnh sửa lịch trình',
  W03: 'Thiết lập quỹ',
  W04: 'Từ chối và báo chuyển lại',
  W05: 'Khôi phục và chống ghi nhận trùng',
};
const brief = value => stripVTControlCharacters(String(value ?? '')).split(/\r?\n/).map(s => s.trim()).find(Boolean) ?? '';

export function formatSummary(report, { runId, round, runtime, resultsPath, cases = [], harnessCode, reportCode, readError } = {}) {
  const lines = ['', '========== TÓM TẮT KIỂM THỬ ==========', `Run: ${runId} | Round: ${round} | Môi trường: ${runtime}`];
  const counts = { PASS: 0, FAIL: 0, FLAKY: 0, SKIP: 0, 'NOT RUN': 0 };
  const seen = new Set();
  function visit(suite) {
    for (const spec of suite.specs ?? []) {
      const id = spec.title.match(/\bW0[1-5]\b/)?.[0];
      for (const test of spec.tests ?? []) {
        seen.add(id);
        const attempts = test.results ?? [];
        const last = attempts.at(-1);
        const status = test.status === 'skipped' || last?.status === 'skipped' ? 'SKIP'
          : test.status === 'flaky' ? 'FLAKY'
          : test.status === 'unexpected' ? 'FAIL'
          : !last ? 'NOT RUN'
          : test.status === 'expected' ? 'PASS'
          : last.status === (test.expectedStatus ?? 'passed') ? 'PASS' : 'FAIL';
        counts[status]++;
        const duration = (attempts.reduce((sum, r) => sum + (r.duration ?? 0), 0) / 1000).toFixed(1);
        lines.push(`[${status}] ${id ?? spec.title}${labels[id] ? ' — ' + labels[id] : ''}${test.projectName ? ' (' + test.projectName + ')' : ''} | ${duration}s | ${attempts.length} lần chạy`);
        if (status === 'FAIL' || status === 'FLAKY') {
          const error = attempts.flatMap(r => r.errors?.length ? r.errors : r.error ? [r.error] : [])[0];
          lines.push(`  Lỗi: ${brief(error?.message ?? error?.value) || last?.status || 'Không có chi tiết'}`);
        }
        if (test.expectedStatus && test.expectedStatus !== 'passed') lines.push(`  Trạng thái mong đợi: ${test.expectedStatus}`);
      }
    }
    for (const child of suite.suites ?? []) visit(child);
  }
  if (report) visit(report);
  else lines.push(`Không đọc được kết quả Playwright: ${brief(readError)}`);
  for (const id of cases.filter(id => !seen.has(id))) lines.push(`[CHƯA CÓ KẾT QUẢ] ${id} — ${labels[id] ?? ''}`);
  lines.push(`Tổng: ${Object.values(counts).reduce((a, b) => a + b, 0)} test | ${Object.entries(counts).map(([key, value]) => `${value} ${key}`).join(' | ')}`);
  for (const error of report?.errors ?? []) lines.push(`Lỗi toàn cục: ${brief(error.message ?? error.value)}`);
  lines.push('FLAKY = đạt sau khi chạy lại; SKIP = bỏ qua; NOT RUN = chưa thực thi.');
  lines.push(`Tiến trình chạy test: ${harnessCode === 0 ? 'OK' : 'LỖI (không đồng nghĩa lỗi nghiệp vụ)'}`);
  lines.push(`Xuất báo cáo: ${reportCode === 0 ? 'OK' : reportCode === 2 ? 'OK — có cảnh báo hồ sơ/kết quả; xem report-data.json' : 'LỖI (tách biệt với kết quả test)'}`);
  lines.push(`Chi tiết JSON: ${resultsPath}`, '=====================================', '');
  return lines.join('\n');
}

export async function printTerminalSummary(options) {
  let report, readError;
  try { report = JSON.parse(await readFile(options.resultsPath, 'utf8')); }
  catch (error) { readError = error.message; }
  console.log(formatSummary(report, { ...options, readError }));
}
