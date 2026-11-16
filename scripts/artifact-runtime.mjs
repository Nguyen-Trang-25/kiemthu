import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { suiteRoot } from '../config/paths.mjs';
// A junction to the provided runtime, not a repository dependency installation.
const require = createRequire(resolve(process.env.WOLFARI_ARTIFACT_RUNTIME ?? resolve(suiteRoot,'work/report-runtime'), 'entry.mjs'));
export const { FileBlob, SpreadsheetFile } = await import(pathToFileURL(require.resolve('@oai/artifact-tool')).href);
