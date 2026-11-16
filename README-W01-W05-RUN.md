# Hướng dẫn chạy bộ W01–W05

## 1. Chuẩn bị

- Node.js và npm; chạy `npm install` trong thư mục này.
- Docker Desktop đang chạy khi thực thi W02–W05.
- Hai ứng dụng nguồn ở `Wolfari-web` và `Wolfari-backend` (có thể đổi bằng
  `WOLFARI_WEB_ROOT` và `WOLFARI_BACKEND_ROOT`).

## 2. Luồng chạy

Chạy toàn bộ hoặc chọn testcase (các test chạy tuần tự, một Run ID):

```powershell
npm run test:all
npm run test:w01
npm run test:w02
npm run test:w03
npm run test:w04
npm run test:w05
npm test -- --cases=W02,W04,W05
npm test -- --cases=W01,W03 --list
```

`--list` chỉ liệt kê test đã chọn, không chạy Docker/Android. Chọn sai mã sẽ
báo lỗi, không tự chuyển sang chạy toàn bộ. `npm test` mặc định chạy cả 5.
Lệnh chọn nhóm/cả bộ mặc định runtime preview; có thể thêm `--runtime=dev`.
Lệnh riêng W02 giữ runtime dev như trước. Test lỗi không mặc định dừng các test
còn lại trong cùng lượt Playwright. Có W01 thì cần Android/ADB + Metro theo README
Android; không có W01 thì không cần thiết bị. Đây là 5 testcase, không phải tự động
chạy cả ba round R1–R3 cho từng testcase.

```powershell
cd D:\Study\HK7\kiemthu
npm run test:list
npm run test:w02   # hoặc test:w03, test:w04, test:w05
```

Runner tạo Run ID riêng, dựng stack cô lập, chạy Playwright và ghi kết quả vào
`test-results/demo1/<run-id>/<runtime>/`. Mỗi runtime có `results.json`,
screenshot/video và log của Playwright; `.local/demo1/<run-id>/` chứa manifest
và cấu hình tạm của stack. Không dùng lại Run ID và không ghi đè evidence cũ.

W01 đã nối Playwright với ADB. Chuẩn bị Docker, thiết bị và Metro theo
[README-W01-ANDROID.md](README-W01-ANDROID.md), rồi chạy `npm run test:w01:android`.
Không cần truyền invitation link bằng tay. Android phải ở phiên test đã đăng xuất.
Bản dựng lại chưa được xác minh end-to-end trên thiết bị; kết quả kiểm tra syntax
và test listing không phải bằng chứng PASS của W01. Chưa có video Android tự động.

## 3. Kiểm soát báo cáo Excel

Chỉ lấy trạng thái từ assertion và `results.json` của đúng Run ID; kiểm tra thêm
manifest, screenshot/video trước khi cập nhật `Test Report.xlsx`. Script cập
nhật workbook phải ghi đúng sheet và dòng testcase, kèm Run ID/bằng chứng.
Sau khi ghi, inspect lại workbook. Không sửa các report/evidence đã nộp và
không chuyển SKIPPED hoặc BLOCKED thành PASS.
