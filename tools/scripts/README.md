# Scripts

- `inspection/`: script doc/inspect va so sanh workbook; co the tao preview trong `work/previews/`.
- `authoring/`: script da dung de tao ban report Web-only; output nam trong `outputs/round1-design-20261108/`, khong ghi de workbook goc.
- `archive/`: script cap nhat cac ban report cu. Mot so script co the ghi du lieu cu vao workbook lich su; khong chay lai neu chua kiem tra input/output trong script.

Mot so script giu duong dan tuyet doi `D:/Study/HK7/kiemthu`. Neu chuyen project sang may/thu muc khac, can cap nhat cac duong dan truoc khi chay.

`authoring/package_w05_evidence.py` đóng gói một round W05 từ kết quả Playwright thật vào `evidence/W05/Rn/`, kiểm tra toàn bộ video, lọc dữ liệu nhạy cảm trong trace và tạo manifest/ảnh nhật ký. Script không ghi đè thư mục bằng chứng đã có. Dùng `--run-id <ID> --round <1|2|3> --spec-sha256 <SHA-256>` sau khi harness hoàn tất; các cờ `--development` và `--preliminary` giữ riêng lịch sử chưa dùng làm kết quả chính thức.
