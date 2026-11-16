import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { suiteRoot } from '../config/paths.mjs';
import { selectCases } from './select-cases.mjs';

const args = process.argv.slice(2);
if (args.some(a => !/^(--cases=|--runtime=)/.test(a) && a !== '--list'))
  throw Error('Options: --cases=all|W01,W03 --runtime=preview|dev --list');
for (const key of ['--cases=', '--runtime='])
  if (args.filter(a => a.startsWith(key)).length > 1) throw Error('Duplicate option: ' + key);
const { ids, grep } = selectCases(args.find(a => a.startsWith('--cases='))?.slice(8));
const runtime = args.find(a => a.startsWith('--runtime='))?.slice(10) ?? 'preview';
if (!['dev', 'preview'].includes(runtime)) throw Error('Invalid runtime');
console.log('Selected: ' + ids.join(', ') + '; runtime=' + runtime);
if (ids.includes('W01')) console.log('W01 requires Android/ADB + Metro configured; see README-W01-ANDROID.md.');
const listing = args.includes('--list');
const result = spawnSync(process.execPath, [
  resolve(suiteRoot, 'scripts', listing ? 'list-tests.mjs' : 'demo1-e2e.mjs'),
  ...(listing ? ['--grep', grep] : ['--runtime=' + runtime, '--grep=' + grep]),
], { cwd: suiteRoot, stdio: 'inherit', windowsHide: true });
if (result.error) console.error('Unable to start test runner: ' + result.error.code);
process.exitCode = result.status ?? 1;
