import { FileBlob, SpreadsheetFile } from './artifact-runtime.mjs';
import { resolve } from 'node:path';
import { suiteRoot } from '../config/paths.mjs';
const wb = await SpreadsheetFile.importXlsx(await FileBlob.load(resolve(suiteRoot,'Test Report.xlsx')));
console.log((await wb.inspect({kind:'sheet',include:'id,name'})).ndjson);
for (const name of ['Loi_Moi_Trip','Lich_Trinh','Quy_Nhom']) {
  const sh = wb.worksheets.getItem(name);
  const values = sh.getRange('A1:O80').values;
  console.log(name, JSON.stringify(values.map((r,i)=>({row:i+1,values:r})).filter(x=>/^W0[1-5]$/.test(x.values[0])).map(x=>({row:x.row,id:x.values[0],roundColumns:x.values.slice(5,8).map(v=> typeof v==='string'?v.slice(0,100):v)}))));
  console.log(JSON.stringify(values.slice(8,11)));
}
