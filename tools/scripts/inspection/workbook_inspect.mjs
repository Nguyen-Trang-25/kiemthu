import { pathToFileURL } from "node:url";
const helperUrl = pathToFileURL("C:/Users/NGUYEN THI TRANG/.codex/plugins/cache/openai-primary-runtime/presentations/26.1105.12137/skills/presentations/container_tools/runtime_helpers.mjs");
const { importRuntimeModule } = await import(helperUrl.href);
const { FileBlob, SpreadsheetFile } = await importRuntimeModule("@oai/artifact-tool");
const inputPath = "D:/Study/HK7/kiemthu/Test Report.xlsx";
const input = await FileBlob.load(inputPath);
const wb = await SpreadsheetFile.importXlsx(input);
console.log((await wb.inspect({kind:"sheet", include:"id,name", maxChars:12000})).ndjson);
for (const name of ["Loi_Moi_Trip","Lich_Trinh","Quy_Nhom","Test Statistics","TestData","Defects"]) {
  try {
    const out = await wb.inspect({kind:"table", sheetId:name, range:"A1:O30", include:"values,formulas", tableMaxRows:30, tableMaxCols:15, tableMaxCellChars:160});
    console.log(`---${name}---`);
    console.log(out.ndjson);
  } catch (e) { console.log(`ERR ${name}: ${e.message}`); }
}
