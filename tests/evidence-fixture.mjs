import { test as base, expect } from '@playwright/test';
import { readFile, readdir, writeFile } from 'node:fs/promises';

// Playwright owns the attempt directory, including retry suffixes. Never search old runs.
export const test = base.extend({
  businessEvidence: [async ({}, use, info) => {
    await use();
    const manifest = JSON.parse(await readFile(process.env.WOLFARI_DEMO1_MANIFEST, 'utf8'));
    const caseId = info.title.match(/REPORT-WEB (W0[1-5])(?:\s|$)/)?.[1];
    const round = Number(info.title.match(/\bR([123])\b/)?.[1] ?? process.env.WOLFARI_ROUND ?? 1);
    const files = {};
    const issues = [];
    for (const entry of await readdir(info.outputDir, { withFileTypes: true }).catch(e => {
      if (e.code === 'ENOENT') return [];
      throw e;
    })) {
      if (!entry.isFile() || !entry.name.endsWith('.json')) continue;
      try { files[entry.name] = JSON.parse(await readFile(info.outputPath(entry.name), 'utf8')); }
      catch { issues.push('Invalid JSON: ' + entry.name); }
    }
    const path = info.outputPath('business-evidence.json');
    await writeFile(path, JSON.stringify({ runId: manifest.runId, caseId, round,
      retry: info.retry, testId: info.testId, files, issues },null,2), {flag:'wx'});
    await info.attach('business-evidence', {contentType:'application/json',path});
  }, { auto: true }],
});
export { expect };
