import fs from "node:fs/promises";
import { pathToFileURL } from "node:url";

const helperUrl = pathToFileURL(
  "C:/Users/NGUYEN THI TRANG/.codex/plugins/cache/openai-primary-runtime/presentations/26.1105.12137/skills/presentations/container_tools/runtime_helpers.mjs",
);
const { importRuntimeModule } = await import(helperUrl.href);
const { FileBlob, SpreadsheetFile } = await importRuntimeModule("@oai/artifact-tool");
const workbook = await SpreadsheetFile.importXlsx(await FileBlob.load("D:/Study/HK7/kiemthu/Test Report.xlsx"));
const sheet = workbook.worksheets.getItem("Loi_Moi_Trip");
const values = sheet.getRange("A12:O12").values[0];
console.log(JSON.stringify(values));
const preview = await workbook.render({ sheetName: "Loi_Moi_Trip", range: "A10:O13", scale: 1, format: "png" });
await fs.writeFile("D:/Study/HK7/kiemthu/outputs/round1-design-20261108/W01_before_web_only.png", new Uint8Array(await preview.arrayBuffer()));
