import fs from "node:fs/promises";
import { pathToFileURL } from "node:url";

const helperUrl = pathToFileURL(
  "C:/Users/NGUYEN THI TRANG/.codex/plugins/cache/openai-primary-runtime/presentations/26.1105.12137/skills/presentations/container_tools/runtime_helpers.mjs",
);
const { importRuntimeModule } = await import(helperUrl.href);
const { FileBlob, SpreadsheetFile } = await importRuntimeModule("@oai/artifact-tool");

const workbook = await SpreadsheetFile.importXlsx(await FileBlob.load("D:/Study/HK7/kiemthu/Test Report.xlsx"));
const sheet = workbook.worksheets.getItem("Loi_Moi_Trip");
sheet.getRange("B12:E12").values = [[
  "[FR-TR-02; AT-03 (một phần); BR-06] Kiểm tra bằng Playwright trên Web rằng Owner tạo được lời mời LINK hợp lệ; trước khi người nhận chấp nhận, lời mời vẫn PENDING và chưa tạo membership. Không kiểm thử bước chấp nhận Android trong W01 Web-only.",
  `1. Khởi tạo fixture TD-W01-R1 trên backend thật: Trip T mới, đang hoạt động/chưa Archive, có N=1 thành viên A (Owner), còn chỗ; tài khoản B đăng nhập được, chưa tham gia T và không có lời mời PENDING hiệu lực. Ghi ID thực tế khi chạy.\n\n2. Chạy Playwright trên Chromium, đăng nhập A và mở Trip T. Xác minh danh sách có N=1 thành viên và không có B.\n\n3. Trên Web, tạo lời mời bằng liên kết cho luồng mời thành viên. Không lưu hoặc đưa token/link bí mật vào artifact; chỉ ghi Invitation ID nếu có thể lấy an toàn.\n\n4. Ghi nhận UI và response của request tạo lời mời. Tải lại trang/danh sách lời mời.\n\n5. Kiểm tra lời mời vẫn PENDING, Trip vẫn có N thành viên và B chưa có membership hoạt động. Đối soát qua endpoint/API hoặc truy vấn backend chỉ đọc nếu có quyền.\n\n6. Lưu screenshot checkpoint, Playwright JSON/trace/video và URL/build/browser/time sau khi chạy thật. W01 Web-only kết thúc tại trạng thái chờ; không thực hiện bước chấp nhận, không dùng kết quả AND01 làm Actual của ca này.`,
  `E1. Owner tạo được LINK/lời mời hợp lệ trên Web; phản hồi thành công theo API contract hiện hành (mã HTTP chỉ ghi khi quan sát được, dự kiến 201).\n\nE2. Sau reload, Invitation vẫn PENDING và gắn đúng Trip/người nhận (nếu lời mời chỉ dùng link thì xác minh theo dữ liệu sẵn có của hệ thống).\n\nE3. Trước khi có hành động chấp nhận, số thành viên vẫn N=1 và B có 0 membership đang hoạt động.\n\nE4. UI Web và dữ liệu backend nhất quán; tạo lời mời không tự thêm B vào Trip.\n\nE5. Đây chỉ xác minh phần Web “tạo lời mời và trạng thái chờ”. Chấp nhận trên Android, trạng thái ACCEPTED, N+1 membership và đồng bộ sau chấp nhận nằm ngoài phạm vi W01 Web-only. Ca này không bao phủ biên Trip đủ 6 thành viên hoặc LINK hết hạn/thu hồi.`,
  `- Web và Gateway thật kết nối cùng backend kiểm thử; Playwright chạy trên Chromium.\n- Fixture mới TD-W01-R1: T đang hoạt động/chưa Archive, có N=1 thành viên A là Owner và còn chỗ.\n- B có tài khoản hoạt động nhưng chưa có membership trong T và không có lời mời PENDING hiệu lực.\n- Không có người khác gia nhập/rời T trong khi chạy.\n- Nếu cần đối soát trạng thái bền vững, có quyền đọc API/backend; không ghi token/link bí mật vào bằng chứng.\n- Chỉ thực hiện các bước Web. Không phụ thuộc Android hoặc ca AND01.`,
]];
sheet.getRange("O12").values = [[
  "ROUND 1 DESIGN ONLY – Tester dự kiến: Nguyễn Thị Trang – Data ID: TD-W01-R1 – Chưa chạy, chưa có ngày/Actual/evidence. Phạm vi chỉ là Web/Playwright đến PENDING; Android accept ngoài phạm vi. R2/R3 thiết kế sau R1.",
]];
sheet.getRange("A12:O12").format.verticalAlignment = "top";
sheet.getRange("A12:O12").format.wrapText = true;
sheet.getRange("A12:O12").format.autofitRows();
workbook.recalculate();

const preview = await workbook.render({ sheetName: "Loi_Moi_Trip", range: "A10:O13", scale: 1, format: "png" });
await fs.writeFile(
  "D:/Study/HK7/kiemthu/outputs/round1-design-20261108/Loi_Moi_Trip_web_only.png",
  new Uint8Array(await preview.arrayBuffer()),
);
await (await SpreadsheetFile.exportXlsx(workbook)).save("D:/Study/HK7/kiemthu/outputs/round1-design-20261108/Test Report - Web Only Design.xlsx");
const check = await workbook.inspect({
  kind: "table",
  sheetId: "Loi_Moi_Trip",
  range: "A12:O12",
  include: "values,formulas",
  tableMaxRows: 1,
  tableMaxCols: 15,
  tableMaxCellChars: 20000,
});
console.log(check.ndjson);
