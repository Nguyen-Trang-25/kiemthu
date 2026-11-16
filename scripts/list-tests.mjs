import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { suiteRoot } from '../config/paths.mjs';
const temp = await mkdtemp(resolve(tmpdir(),'wolfari-list-'));
try {
 const manifest=resolve(temp,'manifest.json');
 await writeFile(manifest,JSON.stringify({webUrl:'http://localhost:59999',gatewayUrl:'http://localhost:59998',artifactDir:temp}));
 const result=spawnSync(process.execPath,[resolve(suiteRoot,'node_modules/@playwright/test/cli.js'),'test','--config',resolve(suiteRoot,'playwright.config.mjs'),'--list','--reporter=list',...process.argv.slice(2)],{cwd:suiteRoot,stdio:'inherit',windowsHide:true,env:{...process.env,WOLFARI_LIST_ONLY:'1',WOLFARI_DEMO1_MANIFEST:manifest}});
 process.exitCode=result.status ?? 1;
} finally { await rm(temp,{recursive:true,force:true}); }

