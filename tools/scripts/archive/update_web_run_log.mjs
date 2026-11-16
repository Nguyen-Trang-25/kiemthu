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
const log = workbook.worksheets.getItem("Web_Run_Log");
const invitation = workbook.worksheets.getItem("Loi_Moi_Trip");
const plan = workbook.worksheets.getItem("Lich_Trinh");
const financeCases = workbook.worksheets.getItem("Quy_Nhom");

const runId = "REPORT-WEB-20261107030209-fb8d5b9c";
const timestamp = 46333 + (10 * 3600 + 3 * 60 + 6) / 86400;
const env =
  "Web 850f8a8f; Backend 7b59158b; preview/Gateway thật; isolated Docker PostgreSQL, RabbitMQ, MinIO, Mailpit; Playwright Chromium 1440x1000";
const evidence =
  "evidence/REPORT-WEB-20261107030209-fb8d5b9c.txt; Wolfari-web/test-results/demo1/20261107030209-fb8d5b9c/preview/results.json; error-context.md; preview-diagnostics.json";

// Keep the two Trang-owned source rows aligned with the current automated run.
invitation.getRange("F12:H12").values = [["Blocked", timestamp, "Nguyễn Thị Trang"]];
invitation.getRange("O12").values = [[
  "W01 – Blocked: Web invitation setup ran partially on the isolated Docker stack, but Android acceptance and the unique-membership check were not executed. Run REPORT-WEB-20261107030209-fb8d5b9c; evidence evidence/REPORT-WEB-20261107030209-fb8d5b9c.txt; DEF-WEB-01 heading assertion stopped the suite before completion.",
]];
plan.getRange("F12:H12").values = [["Not Run", timestamp, "Nguyễn Thị Trang"]];
plan.getRange("O12").values = [[
  "W02 – Not Run: the automated scenario stopped at the Plan heading assertion (DEF-WEB-01) before the concurrency/version-conflict steps. Run REPORT-WEB-20261107030209-fb8d5b9c; evidence evidence/REPORT-WEB-20261107030209-fb8d5b9c.txt.",
]];
financeCases.getRange("F22:H24").values = [
  ["Not Run", timestamp, "Nguyễn Thị Trang"],
  ["Not Run", timestamp, "Nguyễn Thị Trang"],
  ["Not Run", timestamp, "Nguyễn Thị Trang"],
];
financeCases.getRange("O22:O24").values = [
  ["W03 – Not Run: isolated Docker/Playwright run REPORT-WEB-20261107030209-fb8d5b9c stopped at DEF-WEB-01 before Finance setup; no fund, obligations, balance or ledger assertions ran. Evidence: evidence/REPORT-WEB-20261107030209-fb8d5b9c.txt."],
  ["W04 – Not Run: isolated Docker/Playwright run REPORT-WEB-20261107030209-fb8d5b9c stopped at DEF-WEB-01 before Finance state-transition steps. Evidence: evidence/REPORT-WEB-20261107030209-fb8d5b9c.txt."],
  ["W05 – Not Run: isolated Docker/Playwright run REPORT-WEB-20261107030209-fb8d5b9c stopped at DEF-WEB-01 before Finance recovery/replay steps. Evidence: evidence/REPORT-WEB-20261107030209-fb8d5b9c.txt."],
];

log.getRange("A2:P6").values = [
  [
    runId,
    "W01",
    "FR-TR-02; AT-03; AT-25",
    "Web tạo link, kiểm tra PENDING/chưa có membership; Android accept và kiểm tra đúng một membership.",
    "Automated System/Web E2E; integration cross-client",
    "TD-W01",
    "Owner Trip; người nhận chưa thuộc Trip; cần Android accept cùng backend để hoàn tất oracle.",
    env,
    timestamp,
    "Nguyễn Thị Trang",
    "Scenario Playwright đã đi qua các bước invitation helper và mở Plan; dừng trước khi xác nhận Android accept và membership duy nhất.",
    "Blocked",
    evidence,
    "DEF-WEB-01",
    "Not Run",
    "Suite tự động Failed tại demo1.spec.mjs:348 vì test mong heading 'Lịch trình chung' nhưng Web hiển thị 'Lịch trình'. W01 chưa đủ điều kiện kết luận.",
  ],
  [
    runId,
    "W02",
    "FR-PL-10; AT-05; BR-26",
    "Hai phiên sửa Plan; version cũ bị từ chối và không ghi đè dữ liệu mới.",
    "Concurrency/version conflict; automated System/Web E2E",
    "TD-W02",
    "Hai browser contexts cùng đọc version Plan; cần hoàn tất Plan precondition trước concurrency assertions.",
    env,
    timestamp,
    "Nguyễn Thị Trang",
    "Chưa chạy assertion concurrency/version conflict.",
    "Not Run",
    evidence,
    null,
    "Not Run",
    "Scenario tổng hợp dừng ở assertion heading tại demo1.spec.mjs:348 trước các bước W02; không suy ra kết quả concurrency.",
  ],
  [
    runId,
    "W03",
    "FR-FIN-01/02; AT-09",
    "Bật quỹ, Holder xác nhận đích nhận, tạo khoản 200000/300000; số dư vẫn 0.",
    "Automated System/Web E2E; role/invariant check",
    "TD-W03",
    "Owner khác Holder; quỹ thử mới; đích nhận được Holder xác nhận.",
    env,
    timestamp,
    "Nguyễn Thị Trang",
    "Chưa thực thi bước Finance.",
    "Not Run",
    evidence,
    null,
    "Not Run",
    "Scenario tổng hợp dừng trước Finance; không có kết quả về quỹ, khoản đóng hoặc ledger.",
  ],
  [
    runId,
    "W04",
    "FR-FIN-02; AT-09",
    "Chuỗi báo chuyển, từ chối có lý do, báo lại, Holder xác nhận đúng một lần.",
    "State-transition; automated System/Web E2E",
    "TD-W04",
    "Hai khoản PENDING; Holder và contributor dùng browser contexts riêng.",
    env,
    timestamp,
    "Nguyễn Thị Trang",
    "Chưa thực thi bước Finance.",
    "Not Run",
    evidence,
    null,
    "Not Run",
    "Scenario tổng hợp dừng trước Finance; không có kết quả state-transition hoặc ledger.",
  ],
  [
    runId,
    "W05",
    "FR-FIN-02; FR-TR-11; AT-18",
    "Mất phản hồi sau backend commit; recovery/replay không tạo giao dịch trùng; tổng 500000.",
    "Recovery/idempotency; automated System/Web E2E",
    "TD-W05",
    "Fixture Finance mới; intercept response sau HTTP 200; hai nghĩa vụ.",
    env,
    timestamp,
    "Nguyễn Thị Trang",
    "Chưa thực thi bước recovery hoặc xác nhận Finance.",
    "Not Run",
    evidence,
    null,
    "Not Run",
    "Scenario tổng hợp dừng trước Finance; không có recovery/replay assertion.",
  ],
];
log.getRange("A18:B18").values = [[
  "Latest automated run",
  "Failed: heading assertion expected 'Lịch trình chung'; Web rendered 'Lịch trình' (DEF-WEB-01).",
]];
log.mergeCells("B18:P18");
log.getRange("A18").format = {
  fill: "#1F4E78",
  font: { name: "Tahoma", size: 10, bold: true, color: "#FFFFFF" },
  wrapText: true,
};
log.getRange("B18").format.wrapText = true;

workbook.recalculate();
const inspection = await workbook.inspect({
  kind: "table",
  sheetId: "Web_Run_Log",
  range: "A1:P18",
  include: "values,formulas",
  tableMaxRows: 18,
  tableMaxCols: 16,
  tableMaxCellChars: 300,
});
await fs.writeFile(
  "D:/Study/HK7/kiemthu/web_run_log_inspection.ndjson",
  inspection.ndjson,
  "utf8",
);
const preview = await workbook.render({
  sheetName: "Web_Run_Log",
  range: "A1:P18",
  scale: 0.75,
  format: "png",
});
await fs.writeFile(
  "D:/Study/HK7/kiemthu/outputs/REPORT-WEB-20261107/xlsx-render/web_run_log.png",
  new Uint8Array(await preview.arrayBuffer()),
);
const output = await SpreadsheetFile.exportXlsx(workbook);
await output.save(workbookPath);
console.log(inspection.ndjson);
