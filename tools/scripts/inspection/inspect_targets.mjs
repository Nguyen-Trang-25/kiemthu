import fs from "node:fs/promises";
import {pathToFileURL} from "node:url";
const helperUrl=pathToFileURL("C:/Users/NGUYEN THI TRANG/.codex/plugins/cache/openai-primary-runtime/presentations/26.1105.12137/skills/presentations/container_tools/runtime_helpers.mjs");
const {importRuntimeModule}=await import(helperUrl.href); const {FileBlob,SpreadsheetFile}=await importRuntimeModule("@oai/artifact-tool");
const wb=await SpreadsheetFile.importXlsx(await FileBlob.load("D:/Study/HK7/kiemthu/Test Report.xlsx"));
for (const [s,r] of [["Loi_Moi_Trip","A10:O13"],["Lich_Trinh","A10:O14"],["Quy_Nhom","A20:O24"]]) {
 const out=await wb.inspect({kind:"table",sheetId:s,range:r,include:"values,formulas",tableMaxRows:10,tableMaxCols:15,tableMaxCellChars:20000});
 console.log(`---${s} ${r}---\n${out.ndjson}`);
}
for (const s of ["Loi_Moi_Trip","Lich_Trinh","Quy_Nhom"]) { const p=await wb.render({sheetName:s,range:s==="Loi_Moi_Trip"?"A10:O13":s==="Lich_Trinh"?"A10:O14":"A20:O24",scale:1,format:"png"}); await fs.writeFile(`D:/Study/HK7/kiemthu/work/previews/${s}_before.png`,new Uint8Array(await p.arrayBuffer())); }
