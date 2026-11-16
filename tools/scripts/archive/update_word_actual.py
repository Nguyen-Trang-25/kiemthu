from zipfile import ZipFile, ZIP_DEFLATED
from pathlib import Path
src = Path(r'D:/Study/HK7/kiemthu/outputs/REPORT-WEB-20261107/Software Test Documentation - Trang Web.docx')
out = src.with_name('Software Test Documentation - Trang Web.actual.docx')
repls = {
 'Web HEAD 850f8a8fbc3679f58bba0dce77bc6375b9b9c3dd, Backend HEAD 7b59158bef04bcb46ac2ea9e61295f33f3f4a5a7; Playwright Chromium 1.64.1, viewport 1440×1000, runtime preview. Harness tạo Gateway, PostgreSQL, RabbitMQ, MinIO và Mailpit riêng cho runId 20261107030209-fb8d5b9c.':
 'Web HEAD 2f0a1ec7134a2e14259a786fcb61353b31f36057, Backend HEAD 7b59158bef04bcb46ac2ea9e61295f33f3f4a5a7; Playwright Chromium 1.64.1, viewport 1440×1000, runtime preview. Harness tạo Gateway, PostgreSQL, RabbitMQ, MinIO và Mailpit riêng cho runId 20261108051403-4353b677.',
 'Cập nhật phạm vi 5 ca Web W01–W05, môi trường/hash và kết quả lượt Playwright tự động cô lập: DEF-WEB-01; W01 Blocked, W02–W05 Not Run theo bằng chứng.':
 'Cập nhật kết quả 5 ca Web W01–W05 từ lượt REPORT-WEB-20261108051403-4353b677: W01 Blocked do bỏ qua Android; W02–W05 Passed với bằng chứng JSON và ảnh checkpoint.',
 'Lượt hiện tại đã tạo stack cô lập và thực thi Playwright; scenario REAL demo1 thất bại tại assertion heading “Lịch trình chung”/“Lịch trình”. Theo từng ca nghiệp vụ, W01 vẫn Blocked vì thiếu Android acceptance; W02–W05 là Not Run vì các bước tương ứng chưa được tới.':
 'Lượt REPORT-WEB-20261108051403-4353b677 đã tạo stack cô lập và thực thi riêng W02–W05 trên Web. W01 vẫn Blocked vì chưa chạy Android; W02–W05 đã có kết quả Passed. Lỗi assertion heading của scenario REAL demo1 được giữ ở lịch sử, không dùng làm kết quả cho bốn ca Web riêng.',
 'Kết quả hiện tại chưa đủ để kết luận W01–W05 đạt. W01 vẫn Blocked vì thiếu Android acceptance; W02–W05 chưa chạy đến các bước nghiệp vụ riêng. Lượt Playwright tự động được ghi nhận Failed ở cấp scenario do lỗi oracle/UI heading, mã DEF-WEB-01, và cần sửa assertion hoặc UI rồi retest.':
 'Kết quả hiện tại: W01 Blocked do chưa chạy Android; W02–W05 Passed theo lượt Web tự động riêng. Scenario REAL demo1 trước đó có lỗi oracle/UI heading DEF-WEB-01; lỗi lịch sử này không phủ định kết quả của bộ REPORT-WEB đã sửa assertion theo giao diện thực tế.',
 'Bảng truy vết Web của Trang gồm đúng W01–W05. Trong lượt REPORT-WEB-20261107030209-fb8d5b9c, W01 là Blocked; W02, W03, W04 và W05 là Not Run. Một scenario Playwright tự động đã chạy trên stack cô lập nhưng dừng ở assertion heading của Plan trước khi đến các bước W02–W05.':
 'Bảng truy vết Web của Trang gồm đúng W01–W05. Trong lượt REPORT-WEB-20261108051403-4353b677, W01 là Blocked; W02, W03, W04 và W05 là Passed. W02 đã kiểm tra VERSION_CONFLICT; W03 kiểm tra quỹ và hai nghĩa vụ; W04 kiểm tra state transition; W05 kiểm tra recovery/idempotency.',
 'Kết quả Web hiện tại: Total Web = 5; Passed = 0; Failed = 0; Blocked = 1; Not Run = 4. Execution rate = (Passed + Failed) / 5 = 0%. Pass rate chưa có dữ liệu vì chưa có ca Passed hoặc Failed trong năm ca nghiệp vụ. Ở cấp lượt tự động, REAL demo1 = Failed do DEF-WEB-01 (mismatch heading “Lịch trình chung” và “Lịch trình”); lỗi này không được tính thành Failed của một ca W01–W05 khi tiêu chí ca chưa chạy đủ. Các tỷ lệ chỉ áp dụng cho 5 ca Web và không cộng vào tổng 32 ca nhóm.':
 'Kết quả Web hiện tại: Total Web = 5; Passed = 4; Failed = 0; Blocked = 1; Not Run = 0. Execution rate = (4 + 0) / 5 = 80%. Pass rate = 4 / (4 + 0) = 100%. W01 Blocked không tính là Pass. Các tỷ lệ chỉ áp dụng cho 5 ca Web và chưa cộng vào tổng 32 ca của nhóm.',
 'Kết luận chỉ áp dụng cho năm ca Web, bản Web/backend và điều kiện chạy đã ghi. SRS v1.2 còn chờ phê duyệt. Lượt tự động hiện tại là Failed ở cấp scenario do DEF-WEB-01; W01 vẫn Blocked khi chưa có bước Android chấp nhận, W02–W05 chưa được thực thi và không được suy diễn từ kết quả lịch sử.':
 'Kết luận chỉ áp dụng cho năm ca Web, bản Web/backend và điều kiện chạy đã ghi. SRS v1.2 còn chờ phê duyệt. W02–W05 đạt trong lượt Web tự động REPORT-WEB-20261108051403-4353b677; W01 vẫn Blocked vì chưa có Android acceptance. Kết quả không được suy rộng sang các ca khác hoặc tổng 32 ca của nhóm.',
}
with ZipFile(src) as zin:
    files = {n: zin.read(n) for n in zin.namelist()}
xml = files['word/document.xml'].decode('utf-8')
for old, new in repls.items():
    if old not in xml:
        raise SystemExit('missing text: ' + old[:60])
    xml = xml.replace(old, new)
files['word/document.xml'] = xml.encode('utf-8')
with ZipFile(out, 'w', ZIP_DEFLATED) as zout:
    for name, data in files.items():
        zout.writestr(name, data)
print(out)

