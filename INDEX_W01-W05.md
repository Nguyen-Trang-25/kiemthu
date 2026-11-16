# Mục lục tài liệu kiểm thử Web W01–W05

## Bộ chạy độc lập

Luồng trình bày `thiết kế → script → chạy → bằng chứng → báo cáo` nằm trong
`config/`, `scripts/`, `tests/` và `playwright.config.mjs`. Chạy từ thư mục
`kiemthu` bằng `npm run test:list` hoặc các lệnh `npm run test:w02` đến
`npm run test:w05`; kết quả mới được phân biệt bằng Run ID dưới
`test-results/demo1/<run-id>/`. W01 đã nối Web với Android/ADB; xem
[hướng dẫn W01](README-W01-ANDROID.md). Bản dựng lại chưa xác minh end-to-end,
không thay thế bằng chứng lịch sử.

Tài liệu được gom trong thư mục `D:\Study\HK7\kiemthu`.

## Bằng chứng theo test case

| Test case | Hồ sơ chính | Nội dung |
|---|---|---|
| W01 | `evidence/W01/20261109-Android/` | Tạo chuyến đi Web, mời thành viên, chấp nhận trên Android, kiểm tra persistence và reopen |
| W02 | `evidence/W02/R3/` | Hai phiên chỉnh sửa cùng plan version; request stale nhận `409 VERSION_CONFLICT` |
| W03 | `evidence/W03/R3/` | Khởi tạo quỹ và hai khoản đóng góp, kiểm tra trạng thái ban đầu |
| W04 | `evidence/W04/R3/` | Báo cáo chuyển khoản, từ chối, reload, xác nhận và ledger |
| W05 | `evidence/W05/R3/` | Recovery nhiều vòng, xác nhận hai khoản và replay không tạo duplicate |

Mỗi hồ sơ có thể chứa `run/` (JSON/metadata), `screenshots/`, `videos/`, `traces/` và `manifest.md`.

## Báo cáo đầu ra

- `outputs/REPORT-WEB-20261109-W01-Android/`
- `outputs/REPORT-WEB-20261109-W03-final/`
- `outputs/REPORT-WEB-20261109-W04-final/`
- `outputs/REPORT-WEB-20261109-W05-final/`
- `outputs/REPORT-WEB-20261108-W01-final/`

## Nguồn test Web

Các file test nguồn được lưu tại `work/source-web/tests/e2e-demo1/` và giữ nguyên tên gốc từ dự án `Wolfari-web`.

## Lưu ý phạm vi

Các lượt W01–W05 trong thư mục này là hồ sơ kiểm thử nghiệp vụ/demo độc lập. Báo cáo tổng hợp ngày 12/11/2026 của `Wolfari-web/BaoCaoKiemThu` là một lượt chạy khác và đang ghi nhận trạng thái `BLOCKED` do môi trường chưa cấu hình; không ghi đè kết quả PASS của các hồ sơ W01–W05 này.
