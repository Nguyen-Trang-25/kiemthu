import fs from "node:fs/promises";
import { pathToFileURL } from "node:url";

const runtime = await import(
  pathToFileURL(
    "C:/Users/NGUYEN THI TRANG/.codex/plugins/cache/openai-primary-runtime/presentations/26.1105.12137/skills/presentations/container_tools/runtime_helpers.mjs",
  ).href,
);
const { importRuntimeModule } = runtime;
const { FileBlob, SpreadsheetFile } = await importRuntimeModule("@oai/artifact-tool");

const workbookPath =
  "D:/Study/HK7/kiemthu/outputs/REPORT-WEB-20261107/Test Report - Trang Web.xlsx";
const workbook = await SpreadsheetFile.importXlsx(await FileBlob.load(workbookPath));
const runId = "REPORT-WEB-20261107030209-fb8d5b9c";
const runDate = 46333.41881944444;
const evidence =
  "evidence/REPORT-WEB-20261107030209-fb8d5b9c.txt; Wolfari-web/test-results/demo1/20261107030209-fb8d5b9c/preview/results.json; error-context.md; preview-diagnostics.json";

const invitation = workbook.worksheets.getItem("Loi_Moi_Trip");
invitation.getRange("F12:H12").values = [["Blocked", runDate, "Nguyễn Thị Trang"]];
invitation.getRange("O12").values = [[
  `W01 – Blocked (partial): Playwright automated run ${runId} reached invitation helper steps and the Plan page, then failed at demo1.spec.mjs:348 because the oracle expected heading "Lịch trình chung" but Web rendered "Lịch trình" (DEF-WEB-01). Android acceptance and the final one-membership cross-client check remain pending. Evidence: ${evidence}`,
]];

const plan = workbook.worksheets.getItem("Lich_Trinh");
plan.getRange("F12:H12").values = [["Not Run", runDate, "Nguyễn Thị Trang"]];
plan.getRange("O12").values = [[
  `W02 – Not Run: automated run ${runId} stopped at the Plan heading assertion before the concurrency/version-conflict steps; Docker isolated stack and health checks passed. No W02 result is inferred. Evidence: ${evidence}`,
]];

workbook.recalculate();
const checks = {
  invitationTarget: invitation.getRange("A12:O12").values,
  invitationOther: invitation.getRange("A13:O13").values,
  planTarget: plan.getRange("A12:O12").values,
  planOther: plan.getRange("A13:O13").values,
};
await fs.writeFile(
  "D:/Study/HK7/kiemthu/web_case_rows_inspection.json",
  JSON.stringify(checks, null, 2),
  "utf8",
);

for (const [sheetName, fileName] of [
  ["Loi_Moi_Trip", "loi_moi_trip_web.png"],
  ["Lich_Trinh", "lich_trinh_web.png"],
]) {
  const preview = await workbook.render({
    sheetName,
    range: "A10:O13",
    scale: 0.85,
    format: "png",
  });
  await fs.writeFile(
    `D:/Study/HK7/kiemthu/outputs/REPORT-WEB-20261107/xlsx-render/${fileName}`,
    new Uint8Array(await preview.arrayBuffer()),
  );
}

const output = await SpreadsheetFile.exportXlsx(workbook);
await output.save(workbookPath);
console.log(JSON.stringify(checks));
