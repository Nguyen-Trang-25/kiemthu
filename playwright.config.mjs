import { chromium, defineConfig } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { suiteRoot, web } from './config/paths.mjs';
const listing = process.env.WOLFARI_LIST_ONLY === '1';
if (!listing && !process.env.WOLFARI_DEMO1_MANIFEST) throw Error('Use npm test / npm run test:w04');
const manifest = listing ? {webUrl:'http://localhost:59999',gatewayUrl:'http://localhost:59998',artifactDir:resolve(suiteRoot,'test-results/list-only')} : JSON.parse(readFileSync(process.env.WOLFARI_DEMO1_MANIFEST,'utf8'));
const runtime = process.env.WOLFARI_DEMO1_RUNTIME || 'preview';
export default defineConfig({
 testDir: './tests', fullyParallel:false, workers:1, retries:Number(process.env.WOLFARI_RETRIES ?? 0),
 metadata: {runId:manifest.runId, round:Number(process.env.WOLFARI_ROUND ?? 1), runtime},
 timeout:300000, expect:{timeout:20000},
 outputDir:resolve(manifest.artifactDir,runtime),
 reporter:[['list'],['json',{outputFile:resolve(manifest.artifactDir,runtime,'results.json')}]],
 use:{baseURL:manifest.webUrl,headless:true,viewport:{width:1440,height:1000},actionTimeout:20000,navigationTimeout:30000,
 launchOptions:{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || chromium.executablePath()},
 serviceWorkers:'block',reducedMotion:'reduce',trace:'off',screenshot:'on',video:'on'},
 webServer:listing ? undefined : {
 cwd:web,command:'node node_modules/vite/bin/vite.js '+(runtime==='preview'?'preview --outDir dist-demo1 ':'')+'--mode demo --host localhost --port '+new URL(manifest.webUrl).port+' --strictPort',
 url:manifest.webUrl,reuseExistingServer:false,timeout:30000,
 env:{VITE_DATA_MODE:'gateway',VITE_GATEWAY_PROXY_TARGET:manifest.gatewayUrl}}
});

