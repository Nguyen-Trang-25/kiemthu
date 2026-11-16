import fs from "node:fs/promises";
import { pathToFileURL } from "node:url";

const helperUrl = pathToFileURL(
  "C:/Users/NGUYEN THI TRANG/.codex/plugins/cache/openai-primary-runtime/presentations/26.1105.12137/skills/presentations/container_tools/runtime_helpers.mjs",
);
const { importRuntimeModule } = await import(helperUrl.href);
const { FileBlob, SpreadsheetFile } = await importRuntimeModule("@oai/artifact-tool");

const inputPath = "D:/Study/HK7/kiemthu/Test Report.xlsx";
const outputPath = "D:/Study/HK7/kiemthu/Test Report.xlsx";
const workbook = await SpreadsheetFile.importXlsx(await FileBlob.load(inputPath));

const designs = [
  {
    sheet: "Loi_Moi_Trip",
    row: 12,
    id: "W01",
    description:
      "[FR-TR-02; AT-03; AT-25; BR-06] Kiểm tra Owner tạo lời mời LINK trên Web, người nhận xem trước và chấp nhận trên Android; sau đó Web đồng bộ đúng một membership.",
    procedure: `1. Khởi tạo fixture mới TD-W01-R1 trên backend thật: Trip T đang hoạt động, chưa Archive, N=1 thành viên hiện hữu và còn chỗ; A là Owner, B có tài khoản nhưng chưa là thành viên và chưa có lời mời PENDING hiệu lực. Ghi các ID khi chạy thật.\n\n2. Trên Web bằng tài khoản A, mở danh sách thành viên, ghi N và xác nhận B không xuất hiện. Chọn tạo lời mời bằng liên kết, tạo LINK và ghi Invitation ID; không đưa token/link bí mật vào báo cáo.\n\n3. Tải lại Web trước khi B chấp nhận. Kiểm tra lời mời còn PENDING và số thành viên vẫn là N. Lưu ảnh, trace và phản hồi API cần thiết.\n\n4. Chuyển LINK cho ca AND01. Trên Android bằng tài khoản B, mở xem trước nhưng chưa chọn chấp nhận; đối chiếu Trip, người mời và thời hạn. Kiểm tra lại Web/backend để xác nhận chưa có membership.\n\n5. B chấp nhận lời mời đúng một lần trên Android. Lưu bằng chứng Android và ghi kết quả thao tác.\n\n6. A tải lại Web, mở lại danh sách thành viên và kiểm tra trạng thái Invitation, số thành viên, vai trò và khả năng truy cập Trip của B trên các vùng hiển thị liên quan.\n\n7. Đối soát chỉ đọc với backend: Invitation đúng Trip và B, đã ACCEPTED; B có đúng một membership đang hoạt động, role MEMBER, left_at=null; không có bản ghi membership trùng. Ghi Actual/evidence chỉ khi chạy thật.`,
    expected: `E1. Owner tạo được LINK hợp lệ; phản hồi tạo lời mời thành công theo API contract hiện tại (dự kiến HTTP 201).\n\nE2. Trước khi chấp nhận, Invitation ở PENDING, N không đổi và B có 0 membership đang hoạt động; xem trước LINK không tự tạo membership.\n\nE3. Sau khi B chấp nhận, đúng Invitation chuyển ACCEPTED và số thành viên tăng từ N lên N+1.\n\nE4. B có đúng một membership đang hoạt động trong T với role MEMBER và left_at=null; không có membership trùng.\n\nE5. Web, Android và backend cùng phản ánh một trạng thái và cùng một thành viên sau khi tải lại. R1 chỉ là happy path N=1 còn chỗ; chưa bao phủ nhánh biên Trip đủ 6 thành viên hoặc LINK hết hạn/thu hồi.`,
    preconditions: `- Web, Android và Gateway thật dùng chung backend; AND01 phải sẵn sàng cho bước xem trước/chấp nhận.\n- T là Trip mới đang hoạt động, chưa Archive, có N=1 thành viên và chưa chạm giới hạn MVP.\n- A là Owner; B đăng nhập được nhưng chưa có membership và không có Invitation PENDING hiệu lực trong T.\n- Không có người khác gia nhập/rời T trong lúc chạy; dữ liệu fixture không dùng lại từ round khác.\n- Dự kiến công cụ: Playwright trên Chromium cho Web, bằng chứng Android/AND01 riêng; phiên bản và ID thật chỉ ghi khi thực thi.`,
    note:
      "ROUND 1 DESIGN ONLY – Tester dự kiến: Nguyễn Thị Trang – Data ID: TD-W01-R1 – Chưa chạy, chưa có ngày/Actual/evidence. Phụ thuộc AND01; R2/R3 thiết kế sau R1. Giới hạn thành viên là nhánh âm riêng nếu nhóm bổ sung.",
  },
  {
    sheet: "Lich_Trinh",
    row: 12,
    id: "W02",
    description:
      "[FR-PL-10; AT-05; BR-26] Kiểm tra hai phiên Web cùng sửa Plan: phiên A lưu trước, phiên B gửi version cũ bị từ chối và không ghi đè dữ liệu mới.",
    procedure: `1. Khởi tạo fixture độc lập TD-W02-R1: Trip có A là Owner, B được cấp quyền Plan edit và hai Activity trong cùng ngày kiểm thử. Ghi Trip ID, Activity ID và Plan version V ban đầu.\n\n2. Mở hai browser context/phiên Web độc lập cùng backend. A và B cùng đọc Plan version V; chụp checkpoint trước khi sửa. Không có thao tác chỉnh sửa khác.\n\n3. Ở phiên A, sửa mô tả Activity 1 thành “Ăn sáng và chuẩn bị lịch trình tham quan”, bấm Lưu và ghi version mới cùng phản hồi.\n\n4. Ở phiên B, không tải lại. Từ bản đọc version V, sửa mô tả Activity 2 thành “Tham quan và chụp ảnh tại Quảng trường Lâm Viên”. Chụp checkpoint bản nháp B trước khi bấm Lưu, sau đó gửi bản cũ.\n\n5. Ghi phản hồi xung đột của B theo API/UI contract (dự kiến mã 409 nếu contract hiện tại sử dụng mã này). Tách riêng việc UI còn giữ draft B trước reload khỏi yêu cầu backend: draft có thể còn trên màn hình nhưng không được xem là đã lưu.\n\n6. Tải lại cả hai phiên. Đối chiếu Plan version, nội dung hai Activity, Activity ID và lịch sử/thời điểm thay đổi trên Web và backend chỉ đọc.`,
    expected: `E1. Hai phiên ban đầu cùng đọc đúng Plan version V và cùng dữ liệu Activity đã ghi nhận.\n\nE2. Phiên A lưu thành công; version Plan tăng đúng một lần và nội dung Activity 1 được bảo toàn.\n\nE3. Phiên B gửi version cũ bị từ chối theo contract; không hiển thị thành công giả và không tạo cập nhật backend từ bản cũ.\n\nE4. Nội dung A vẫn tồn tại; nội dung nháp B không tự xuất hiện trên backend. Việc UI giữ hoặc xoá draft B sau khi reload được ghi nhận riêng, không thay thế kiểm tra dữ liệu chung.\n\nE5. Sau reload, hai phiên nhìn thấy cùng dữ liệu mới nhất; không mất, nhân bản hoặc thay đổi ngoài ý muốn Activity/Plan.`,
    preconditions: `- Fixture mới TD-W02-R1; Trip đang hoạt động, A là Owner, B có quyền Plan edit.\n- Có tối thiểu hai Activity hợp lệ, lưu sẵn ID, ngày/giờ và nội dung ban đầu; hai phiên đọc cùng version V.\n- Hai browser context Playwright/Chromium đăng nhập độc lập, dùng chung Gateway thật; không có người khác sửa Plan.\n- Dữ liệu mỗi round độc lập hoặc được reset có đối soát; không dùng ID thực tế trước khi chạy để làm bằng chứng.`,
    note:
      "ROUND 1 DESIGN ONLY – Tester dự kiến: Nguyễn Thị Trang – Data ID: TD-W02-R1 – Chưa chạy, chưa có ngày/Actual/evidence. Kỹ thuật: concurrency/version conflict với hai browser context. R2/R3 chỉ thiết kế sau khi R1 có kết quả.",
  },
  {
    sheet: "Quy_Nhom",
    row: 22,
    id: "W03",
    description:
      "[FR-FIN-01; FR-FIN-02; AT-09] Kiểm tra Owner bật quỹ, chỉ định Holder, Holder xác nhận đích nhận và Owner tạo đúng hai nghĩa vụ đóng góp trên Web.",
    procedure: `1. Khởi tạo fixture độc lập TD-W03-R1: Trip mới chưa bật Finance; A là Owner, B là Fund Holder khác A, C và D là thành viên hoạt động không phải Holder. Chuẩn bị budget TEST 900.000 VND và đích nhận TEST.\n\n2. Trên Web bằng A, bật quỹ, chọn B làm Holder, nhập ngân sách và thông tin nhận tiền TEST. Ghi Fund ID và snapshot số dư/sổ quỹ trước thao tác.\n\n3. Mở phiên Web riêng bằng B. Trong Quỹ nhóm, kiểm tra thông tin đích nhận và xác nhận.\n\n4. A tải lại trang, tạo một đợt thu gồm đúng hai nghĩa vụ: C 200.000 VND và D 300.000 VND. Ghi Contribution ID, người phải đóng, số tiền và trạng thái.\n\n5. Tải lại các vùng Quỹ nhóm/danh sách khoản đóng và đối soát backend chỉ đọc: Finance, Holder, destination, contributions, balance và ledger.`,
    expected: `E1. Finance chuyển OPEN, chỉ có Holder B và đích nhận TEST được lưu/xác nhận nhất quán.\n\nE2. Có đúng hai nghĩa vụ của C=200.000 VND và D=300.000 VND, cả hai ở PENDING; không tạo nghĩa vụ thừa hoặc sai người.\n\nE3. Bật quỹ, xác nhận đích nhận và tạo nghĩa vụ chưa tạo bút toán thu; số dư vẫn 0 VND và ledger có 0 dòng.\n\nE4. Budget 900.000 VND là mục tiêu cấu hình, không được cộng vào số dư quỹ.\n\nE5. Sau reload, UI và backend vẫn giữ đúng Holder, destination, hai nghĩa vụ, trạng thái, số dư và ledger.`,
    preconditions: `- Fixture mới TD-W03-R1 trên backend thật; Trip đang hoạt động và chưa bật Finance.\n- A là Owner; B là Holder khác A; C/D là thành viên hoạt động và không phải Holder.\n- Chuẩn bị dữ liệu TEST, budget 900.000 VND, destination TEST (VCB, STK TEST, HOLDER TEST); không dùng thông tin ngân hàng thật.\n- Web dùng Playwright/Chromium, A và B có phiên riêng; không dùng trực tiếp kết quả chạy của W04/W05 hoặc fixture round khác.`,
    note:
      "ROUND 1 DESIGN ONLY – Tester dự kiến: Nguyễn Thị Trang – Data ID: TD-W03-R1 – Chưa chạy, chưa có ngày/Actual/evidence. Kiểm thử Web E2E với backend thật; không coi dữ liệu TEST là tiền đã chuyển/nhận. R2/R3 để sau R1.",
  },
  {
    sheet: "Quy_Nhom",
    row: 23,
    id: "W04",
    description:
      "[FR-FIN-02; AT-09] Kiểm tra người đóng báo chuyển, Holder từ chối có lý do, người đóng báo lại và Holder xác nhận đúng một khoản trên Web.",
    procedure: `1. Khởi tạo fixture riêng TD-W04-R1, không phụ thuộc việc W03 đã chạy: Finance OPEN, B là Holder, C có nghĩa vụ 200.000 VND và D có nghĩa vụ 300.000 VND; cả hai PENDING, số dư 0 VND, ledger 0 dòng.\n\n2. C mở phiên Web riêng, chọn đúng nghĩa vụ 200.000 VND và báo đã chuyển. Ghi trạng thái và snapshot số dư/ledger.\n\n3. B tải lại, chọn đúng khoản của C, từ chối và nhập lý do chính xác “Chưa nhận TEST lần đầu”.\n\n4. C tải lại, kiểm tra khoản trở về PENDING và lý do vẫn đọc được; sau đó báo chuyển lại. Kiểm tra khoản là TRANSFER_REPORTED, số dư vẫn 0 VND và ledger vẫn 0 dòng.\n\n5. B tải lại và xác nhận đã nhận khoản của C một lần.\n\n6. Tải lại cả hai phiên, kiểm tra C/D, số dư, lịch sử quỹ và đối soát backend chỉ đọc.`,
    expected: `E1. Báo chuyển lần đầu đưa nghĩa vụ C sang TRANSFER_REPORTED; chưa tăng số dư và chưa tạo ledger.\n\nE2. Từ chối đưa C về PENDING và lưu đúng lý do “Chưa nhận TEST lần đầu”; lý do vẫn hiển thị sau reload.\n\nE3. Báo lại đưa C sang TRANSFER_REPORTED; trước xác nhận, số dư vẫn 0 VND và ledger vẫn 0 dòng.\n\nE4. Holder xác nhận hợp lệ đưa C sang CONFIRMED, tăng số dư đúng 200.000 VND và tạo đúng một bút toán thu tương ứng.\n\nE5. D vẫn PENDING; không có bút toán thu trùng hoặc thay đổi ngoài ý muốn sau reload.`,
    preconditions: `- Fixture mới TD-W04-R1 tương đương hậu điều kiện đầu của luồng Finance, nhưng không dùng trực tiếp dữ liệu/ID từ W03.\n- Finance OPEN; B là Holder; C và D là người đóng khác Holder; C=200.000 VND và D=300.000 VND đều PENDING.\n- Số dư ban đầu 0 VND, ledger 0 dòng; C và B đăng nhập ở hai phiên Web độc lập.\n- Dữ liệu TEST, Web/Playwright/Chromium và backend thật sẵn sàng; không có thao tác Finance khác trong lúc chạy.`,
    note:
      "ROUND 1 DESIGN ONLY – Tester dự kiến: Nguyễn Thị Trang – Data ID: TD-W04-R1 – Chưa chạy, chưa có ngày/Actual/evidence. State-transition: PENDING → TRANSFER_REPORTED → PENDING → TRANSFER_REPORTED → CONFIRMED. R2/R3 để sau R1.",
  },
  {
    sheet: "Quy_Nhom",
    row: 24,
    id: "W05",
    description:
      "[FR-FIN-02; FR-TR-11; AT-18] Kiểm tra khôi phục sau khi mất phản hồi phía Web nhưng backend đã ghi nhận xác nhận khoản đóng, không tạo giao dịch trùng.",
    procedure: `1. Khởi tạo fixture Finance mới TD-W05-R1 trên backend thật: quỹ OPEN, B là Holder, C có khoản 200.000 VND ở TRANSFER_REPORTED, D có khoản 300.000 VND ở PENDING, số dư 0 VND và ledger 0 dòng.\n\n2. Trong context Holder, intercept đúng request xác nhận khoản C. Cho route.fetch() gửi request tới Gateway thật, đợi backend trả thành công (dự kiến HTTP 200), rồi abort một lần bằng connectionreset. Đây là điều kiện tạo lỗi mạng có chủ ý, không tự là defect.\n\n3. B bấm xác nhận C. Ghi thông báo và trạng thái không chắc kết quả; không kết luận thất bại chỉ vì response bị mất. Tải lại và dùng chức năng kiểm tra lại kết quả/replay theo luồng hiện có; sau đó gỡ route.\n\n4. Đối chiếu C trên Web/backend: CONFIRMED, balance 200.000 VND và đúng một dòng IN. Lưu ID dòng ledger để so sánh sau recovery.\n\n5. D báo chuyển 300.000 VND, B xác nhận D. Tải lại hoặc mở context mới rồi đối soát cả hai khoản, balance và ledger bằng dữ liệu chỉ đọc.\n\n6. Gửi lại thao tác recovery/replay nếu luồng yêu cầu và kiểm tra invariant: cùng các Contribution/Ledger ID, không có dòng IN thứ hai và không tăng số dư lần hai.`,
    expected: `E1. Khi response bị mất sau khi backend đã xử lý, Web không kết luận chắc chắn thành công/thất bại sai; người dùng có đường kiểm tra lại kết quả.\n\nE2. Sau reload/recovery, C ở CONFIRMED, số dư tăng đúng 200.000 VND và có đúng một dòng IN; ID dòng không đổi qua replay.\n\nE3. Sau khi D báo và B xác nhận, C và D đều CONFIRMED; Finance vẫn OPEN và số dư là 500.000 VND.\n\nE4. Ledger có đúng hai dòng IN, lần lượt 200.000 và 300.000 VND; không có dòng trùng hoặc số dư tăng hai lần.\n\nE5. Gửi lại cùng thao tác sau mất response không tạo tác động nghiệp vụ trùng. connectionreset chỉ là fault injection của testcase; chỉ ghi Failed nếu ứng dụng xử lý sai expected.`,
    preconditions: `- Fixture mới TD-W05-R1, độc lập với W03/W04; backend/Gateway thật đang hoạt động.\n- Finance OPEN; B là Holder; C=200.000 VND ở TRANSFER_REPORTED; D=300.000 VND ở PENDING; balance=0 VND, ledger=0 dòng.\n- Playwright cho phép route.fetch() tới Gateway thật và abort đúng một lần; chuẩn bị log/trace không chứa token, cookie hay dữ liệu nhạy cảm.\n- Dùng context Holder và Member riêng; các ID Contribution/Ledger chỉ được ghi khi chạy thật.`,
    note:
      "ROUND 1 DESIGN ONLY – Tester dự kiến: Nguyễn Thị Trang – Data ID: TD-W05-R1 – Chưa chạy, chưa có ngày/Actual/evidence. Kỹ thuật: recovery/idempotency với fault injection; E5 kiểm tra invariant sau reload/replay. R2/R3 để sau R1.",
  },
];

for (const d of designs) {
  const sheet = workbook.worksheets.getItem(d.sheet);
  sheet.getRange(`A${d.row}`).values = [[d.id]];
  sheet.getRange(`B${d.row}:E${d.row}`).values = [[d.description, d.procedure, d.expected, d.preconditions]];
  // The source workbook uses Pending for a case that has not been executed.
  // Keep that convention so the existing sheet summaries remain consistent.
  sheet.getRange(`F${d.row}`).values = [["Pending"]];
  sheet.getRange(`G${d.row}:N${d.row}`).clear({ applyTo: "contents" });
  sheet.getRange(`O${d.row}`).values = [[d.note]];
  sheet.getRange(`A${d.row}:O${d.row}`).format.verticalAlignment = "top";
  sheet.getRange(`A${d.row}:O${d.row}`).format.wrapText = true;
  sheet.getRange(`A${d.row}:O${d.row}`).format.autofitRows();
}

workbook.recalculate();

const outputDir = "D:/Study/HK7/kiemthu/outputs/round1-design-20261108";
await fs.mkdir(outputDir, { recursive: true });
for (const [sheetName, range] of [
  ["Loi_Moi_Trip", "A10:O13"],
  ["Lich_Trinh", "A10:O14"],
  ["Quy_Nhom", "A20:O24"],
]) {
  const preview = await workbook.render({ sheetName, range, scale: 1, format: "png" });
  await fs.writeFile(`${outputDir}/${sheetName}_round1_design.png`, new Uint8Array(await preview.arrayBuffer()));
}

const exported = await SpreadsheetFile.exportXlsx(workbook);
await exported.save(outputPath);

for (const [sheetName, range] of [
  ["Loi_Moi_Trip", "A12:O12"],
  ["Lich_Trinh", "A12:O12"],
  ["Quy_Nhom", "A22:O24"],
]) {
  const check = await workbook.inspect({
    kind: "table",
    sheetId: sheetName,
    range,
    include: "values,formulas",
    tableMaxRows: 5,
    tableMaxCols: 15,
    tableMaxCellChars: 20000,
  });
  console.log(`---${sheetName} ${range}---`);
  console.log(check.ndjson);
}
const errors = await workbook.inspect({
  kind: "match",
  searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A|#NUM!|#NULL!|#SPILL!|#CALC!",
  options: { useRegex: true, maxResults: 300 },
  summary: "round 1 design formula error scan",
});
console.log("---formula-errors---");
console.log(errors.ndjson);
