import {readFile,realpath} from 'node:fs/promises';
import {dirname,resolve,relative,isAbsolute} from 'node:path';
import {flatten} from './report-model.mjs';
export async function loadResults(manifest) {
  let results;
  try { results=JSON.parse(await readFile(manifest.resultsPath,'utf8')); }
  catch(e) { if(e.code==='ENOENT') return null; throw e; }
  const root=await realpath(dirname(manifest.resultsPath));
  for(const {test} of flatten(results)) for(const r of test.results??[]) for(const a of r.attachments??[]) {
    if(a.name!=='business-evidence') continue;
    // JSON reporter path is the authoritative link to this attempt's separate JSON.
    if(!a.path) {delete a.body;continue;}
    try {
      const file=await realpath(resolve(a.path)), rel=relative(root,file);
      if(isAbsolute(rel)||rel==='..'||rel.startsWith('..\\')||rel.startsWith('../')) throw Error('Evidence outside this run');
      a.body=(await readFile(file)).toString('base64');
    } catch(e) { delete a.body; a.loadError=e.message; }
  }
  return results;
}
