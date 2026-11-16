import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { suiteRoot } from '../config/paths.mjs';
import { buildRecords } from './report-model.mjs';
import { loadResults } from './load-results.mjs';

const manifestPath = resolve(process.argv[2] ?? '');
const manifest = JSON.parse(await readFile(manifestPath,'utf8'));
const harness = JSON.parse(await readFile(resolve(dirname(manifestPath),'harness.json'),'utf8'));
const results = await loadResults(manifest);
const records = buildRecords(results,manifest,harness);
const out = resolve(suiteRoot,'outputs',manifest.runId);
await mkdir(out); // Exclusive publication: never overwrite an existing run.
await writeFile(resolve(out,'report-data.json'),JSON.stringify({manifest,harness,records,globalErrors:results?.errors ?? []},null,2),{flag:'wx'});
const changes = records.map(record => {
  const history = record.attempts.map(a => `Lần ${a.retry+1}: ${a.rawStatus}, ${a.duration} ms${a.errors.length ? ', '+a.errors.join('; ') : ''}`).join('\n');
  const narrative = [
    ...(manifest.synthetic ? ['DỮ LIỆU GIẢ LẬP KIỂM TRA PIPELINE — KHÔNG PHẢI KẾT QUẢ SẢN PHẨM.'] : []),
    `Run ID: ${record.runId}. ${record.caseId} R${record.round}.`,
    `Playwright: ${record.rawStatus ?? 'không có kết quả'}. ${record.retryNote}`,
    `Thời gian: ${record.startTime ?? 'chưa thực thi'}; ${record.duration ?? 'n/a'} ms.`,
    `Actual: ${record.actual || 'Chưa có dữ liệu nghiệp vụ hợp lệ để mô tả.'}`,
    `Hồ sơ: ${record.dossier}. ${record.issues.join('; ')}`,
    `Lỗi/lý do: ${record.errors.join('; ') || 'Không có lỗi được Playwright ghi nhận.'}`,
    history,
    `Bằng chứng: ${record.evidencePath} (business-evidence, retry ${record.retry ?? 'n/a'}).`,
    'Chi tiết/lịch sử: report-data.json cùng thư mục. FAIL không tự động kết luận defect.',
  ].filter(Boolean).join('\n\n');
  let safeNarrative = manifest.synthetic ? narrative.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\x00-\x7F]/g,'?') : narrative;
  safeNarrative = safeNarrative.split('\\n').join(String.fromCharCode(10));
  if (safeNarrative.length > 32767) throw Error('Excel cell text limit exceeded');
  let date = null;
  if (record.startTime) {
    const parts = new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(record.startTime));
    const p = Object.fromEntries(parts.map(x=>[x.type,x.value]));
    date = (Date.UTC(Number(p.year),Number(p.month)-1,Number(p.day))-Date.UTC(1899,11,30))/86400000;
  }
  return {caseId:record.caseId,round:record.round,status:record.status,date,narrative:safeNarrative};
});
const plan = resolve(out,'changes.json');
await writeFile(plan,JSON.stringify(changes),{flag:'wx'});
const target = resolve(out,`Test Report-${manifest.runId}.xlsx`);
// Windows Artifact Tool aborts in the WASM calculation engine on this template.
// Stdlib OOXML fallback preserves native features instead of reserializing the book.
const writer = spawnSync(process.env.WOLFARI_PYTHON ?? 'python',[
  resolve(suiteRoot,'scripts/write-report-xlsx.py'),resolve(suiteRoot,'Test Report.xlsx'),plan,target,
],{stdio:'inherit',windowsHide:true});
if(writer.status!==0) throw Error('Workbook export/read-back verification failed');
console.log('Verified report: '+target);
process.exitCode = records.some(r=>r.issues.length) || results?.errors?.length ? 2 : 0;
