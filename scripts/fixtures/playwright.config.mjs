import {defineConfig} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
const m=JSON.parse(readFileSync(process.env.WOLFARI_DEMO1_MANIFEST,'utf8'));
export default defineConfig({testDir:'.',testMatch:'contract.spec.mjs',workers:1,retries:1,
  metadata:{runId:m.runId,round:1,runtime:'preview'},outputDir:resolve(m.artifactDir,'preview'),
  reporter:[['list'],['json',{outputFile:resolve(m.artifactDir,'preview/results.json')}]]});
