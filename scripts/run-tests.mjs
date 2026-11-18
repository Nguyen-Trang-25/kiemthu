import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { suiteRoot } from '../config/paths.mjs';
import { selectCases } from './select-cases.mjs';
import { mkdir, writeFile } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import { printTerminalSummary } from './terminal-summary.mjs';

const args = process.argv.slice(2);
if (args.some(a => !/^(--cases=|--runtime=|--round=|--retries=)/.test(a) && a !== '--list'))
  throw Error('Options: --cases=all|W01,W03 --runtime=preview|dev --round=1|2|3|all --retries=0..3 --list');
for (const key of ['--cases=', '--runtime=', '--round=', '--retries='])
  if (args.filter(a => a.startsWith(key)).length > 1) throw Error('Duplicate option: ' + key);
const { ids, grep } = selectCases(args.find(a => a.startsWith('--cases='))?.slice(8));
const runtime = args.find(a => a.startsWith('--runtime='))?.slice(10) ?? 'preview';
if (!['dev', 'preview'].includes(runtime)) throw Error('Invalid runtime');
console.log('Selected: ' + ids.join(', ') + '; runtime=' + runtime);
if (ids.includes('W01')) console.log('W01 requires Android/ADB + Metro configured; see README-W01-ANDROID.md.');
const selectedRound = args.find(a => a.startsWith('--round='))?.slice(8) ?? '1';
const retries = args.find(a => a.startsWith('--retries='))?.slice(10) ?? '0';
if (!['1','2','3','all'].includes(selectedRound) || !/^[0-3]$/.test(retries)) throw Error('Invalid round/retries');
let failed = false;
for (const round of selectedRound === 'all' ? [1,2,3] : [Number(selectedRound)]) {
  const env = {...process.env, WOLFARI_ROUND:String(round), WOLFARI_RETRIES:retries};
  for (const id of ['W01','W02','W03','W04','W05']) env[`WOLFARI_${id}_ROUND`] = String(round);
  if (args.includes('--list')) {
    const p = spawnSync(process.execPath,[resolve(suiteRoot,'scripts/list-tests.mjs'),'--grep',grep],{cwd:suiteRoot,env,stdio:'inherit',windowsHide:true});
    failed ||= p.status !== 0;
    continue;
  }
  const runId = new Date().toISOString().replace(/\D/g,'').slice(0,14) + '-' + randomBytes(4).toString('hex');
  const runDir = resolve(suiteRoot,'test-results/demo1',runId);
  await mkdir(runDir,{recursive:true});
  const manifest = {runId,round,cases:ids,runtime,resultsPath:resolve(runDir,runtime,'results.json'),startedAt:new Date().toISOString()};
  const manifestPath = resolve(runDir,'run.json');
  await writeFile(manifestPath,JSON.stringify(manifest,null,2),{flag:'wx'});
  console.log(`Run ${runId}: ${ids.join(',')} R${round} (${runtime})`);
  const p = spawnSync(process.execPath,[resolve(suiteRoot,'scripts/demo1-e2e.mjs'),`--runtime=${runtime}`,`--grep=${grep}`],
    {cwd:suiteRoot,env:{...env,WOLFARI_RUN_ID:runId},stdio:'inherit',windowsHide:true});
  const harness = {exitCode:p.status,signal:p.signal,error:p.error?.message ?? (p.status !== 0 ? 'Harness/test thất bại; xem log và results.json.' : null)};
  await writeFile(resolve(runDir,'harness.json'),JSON.stringify(harness,null,2),{flag:'wx'});
  // Reporting runs even if setup or assertions failed. Never mask the runner exit code.
  const report = spawnSync(process.execPath,[resolve(suiteRoot,'scripts/report-run.mjs'),manifestPath],{cwd:suiteRoot,stdio:'inherit',windowsHide:true});
  await printTerminalSummary({ ...manifest, harnessCode:p.status, reportCode:report.status });
  failed ||= p.status !== 0 || report.status !== 0;
}
process.exitCode = failed ? 1 : 0;
