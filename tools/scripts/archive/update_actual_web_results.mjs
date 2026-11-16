import fs from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
const runtime = await import(pathToFileURL('C:/Users/NGUYEN THI TRANG/.codex/plugins/cache/openai-primary-runtime/presentations/26.1105.12137/skills/presentations/container_tools/runtime_helpers.mjs').href);
const { importRuntimeModule } = runtime;
const { FileBlob, SpreadsheetFile } = await importRuntimeModule('@oai/artifact-tool');
const path = 'D:/Study/HK7/kiemthu/outputs/REPORT-WEB-20261107/Test Report - Trang Web.xlsx';
const wb = await SpreadsheetFile.importXlsx(await FileBlob.load(path));
const run = 'REPORT-WEB-20261108051403-4353b677';
const date = 46334.21875;
const evidence = `Wolfari-web/test-results/demo1/20261108051403-4353b677/preview/results.json; W02-conflict.json; W03-initial.json; W04-rejected.json; W04-reported-again.json; W05-response-lost.png; W05-confirmed-two.json`;
const inv = wb.worksheets.getItem('Loi_Moi_Trip');
inv.getRange('F12:H12').values = [['Blocked', date, 'Nguyễn Thị Trang']];
inv.getRange('O12').values = [[`W01 – Blocked: bỏ qua phần Android theo phạm vi lượt chạy; chưa kết luận membership cross-client. Evidence: ${evidence}`]];
const plan = wb.worksheets.getItem('Lich_Trinh');
plan.getRange('F12:H12').values = [['Passed', date, 'Nguyễn Thị Trang']];
plan.getRange('O12').values = [[`W02 – Passed: phiên A lưu 200, phiên B gửi cùng expected_plan_version=2 và nhận 409 VERSION_CONFLICT; dữ liệu A còn nguyên, draft B được giữ. Evidence: ${evidence}`]];
const fin = wb.worksheets.getItem('Quy_Nhom');
fin.getRange('F22:H24').values = [['Passed', date, 'Nguyễn Thị Trang'], ['Passed', date, 'Nguyễn Thị Trang'], ['Passed', date, 'Nguyễn Thị Trang']];
fin.getRange('O22:O24').values = [
  [`W03 – Passed: quỹ OPEN, Holder đã xác nhận đích nhận, nghĩa vụ 200000/300000, số dư 0, ledger rỗng ban đầu. Evidence: ${evidence}`],
  [`W04 – Passed: PENDING → TRANSFER_REPORTED → PENDING (giữ lý do) → TRANSFER_REPORTED → CONFIRMED; số dư 200000, đúng 1 IN. Evidence: ${evidence}`],
  [`W05 – Passed: mất phản hồi sau HTTP 200, recovery không tạo trùng; hai nghĩa vụ CONFIRMED, tổng 500000, đúng 2 IN. Evidence: ${evidence}`],
];
const log = wb.worksheets.getItem('Web_Run_Log');
const common = ['System/Web E2E tự động', 'TD'];
const rows = [
  [run,'W01','FR-TR-02; AT-03; AT-25','Web tạo lời mời; Android accept và một membership','Integration cross-client','W01','Android client cần thiết', 'Web preview + isolated Docker; Playwright Chromium 1440x1000',date,'Nguyễn Thị Trang','Android chưa chạy trong lượt này','Blocked',evidence,'','Not Run','Bỏ qua theo yêu cầu; không tính Pass'],
  [run,'W02','FR-PL-10; AT-05; BR-26','Hai phiên sửa Plan, stale version bị từ chối','Concurrency/version conflict','W02','Hai browser contexts', 'Web preview + isolated Docker; Playwright Chromium 1440x1000',date,'Nguyễn Thị Trang','A=200; B=409 VERSION_CONFLICT; draft B retained','Passed',evidence,'','Not Run','Ảnh checkpoint W02'],
  [run,'W03','FR-FIN-01/02; AT-09','Bật quỹ, xác nhận đích nhận, hai nghĩa vụ','Role/invariant','W03','Owner khác Holder','Web preview + isolated Docker; Playwright Chromium 1440x1000',date,'Nguyễn Thị Trang','OPEN; 200000/300000 PENDING; balance 0; ledger 0','Passed',evidence,'','Not Run','Ảnh và JSON checkpoint'],
  [run,'W04','FR-FIN-02; AT-09','Chuỗi báo chuyển, từ chối, báo lại, xác nhận','State-transition','W04','Holder và contributor riêng','Web preview + isolated Docker; Playwright Chromium 1440x1000',date,'Nguyễn Thị Trang','Giữ lý do từ chối; balance 200000; đúng 1 IN','Passed',evidence,'','Not Run','Ảnh và JSON checkpoint'],
  [run,'W05','FR-FIN-02; FR-TR-11; AT-18','Mất phản hồi sau commit, recovery/idempotency','Recovery/idempotency','W05','Intercept response sau HTTP 200','Web preview + isolated Docker; Playwright Chromium 1440x1000',date,'Nguyễn Thị Trang','Recovery thành công; balance 500000; đúng 2 IN','Passed',evidence,'','Not Run','Ảnh response-lost và JSON cuối'],
];
log.getRange('A2:P6').values = rows;
wb.recalculate();
const out = await SpreadsheetFile.exportXlsx(wb); await out.save(path);
await fs.writeFile('D:/Study/HK7/kiemthu/web_actual_results.json', JSON.stringify({run, statuses:{W01:'Blocked',W02:'Passed',W03:'Passed',W04:'Passed',W05:'Passed'}, evidence},null,2));
console.log('updated actual Web results');
