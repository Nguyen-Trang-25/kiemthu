# WOLFARI — THIẾT KẾ 3 ROUND: WEB VÀ TÍCH HỢP WEB–ANDROID (W01–W05)

**Bản hoàn thiện để triển khai:** Ba round cho mỗi test case, lưu **video toàn bộ quá trình + ảnh tại checkpoint + trace + kết quả đối soát backend**. Các mục thiết kế là kế hoạch/hướng dẫn; chỉ các mục **Kết quả thực thi** có evidence đi kèm mới ghi nhận lượt kiểm thử đã chạy.

**Nguồn đối chiếu (bản tải lên trong cuộc trò chuyện):** `Test Report.xlsx` (W01 tại `Loi_Moi_Trip!A12:O12`, W02 tại `Lich_Trinh!A12:O12`, W03–W05 tại `Quy_Nhom!A22:O24`), `Wolfari_SRS_v1.2(3).docx`, `Software Test Documentation (2).docx`. Khi nội dung SRS và mã yêu cầu trong Excel khác nhau, ghi rõ sai lệch, không tự sửa các ca của người khác.

> **Trạng thái:** Tài liệu giữ phần thiết kế A/B làm baseline; **W02 và W04 đã được thực thi đủ R1–R3** và có kết quả/evidence ở các mục “Kết quả thực thi W02/W04” bên dưới. Các ca khác vẫn chỉ là thiết kế nếu chưa có evidence tương ứng.
> **Phạm vi:** Bài cuối kỳ môn Kiểm thử phần mềm — **chỉ 5 ca Web W01–W05 của Trang**. W01 là kiểm thử tích hợp Web–Android: Trang điều khiển Web bằng Playwright Test trên Chromium và **tự thao tác phần Android bằng tài khoản test B để khép kín W01**. AND01 là test case độc lập **do Quyên phụ trách**, không chỉnh sửa và không lấy kết quả W01 để ghi hộ AND01. Trong báo cáo W01 ghi đúng người thao tác Android thực tế là Trang; tên Quyên chỉ được dùng cho trường **phân công/phụ trách AND01**, không được dùng thay người chạy.
> **Cấu trúc:** 5 test case × 3 round. Có **hai phương án A/B thay thế nhau**; không phải 30 lượt kiểm thử bắt buộc.

## 1. Hướng dẫn đọc và quy tắc áp dụng

1. **Mọi round thực hiện toàn bộ các bước gốc và đối chiếu đủ E1–E5** của test case tương ứng dưới đây. Các biến thể round là phần **bổ sung**, không phải thay thế bước.
2. **Chỉ chọn một phương án cho một test case.** Chạy Round 1 trước: nếu thực sự phát hiện bug, theo **A (Có lỗi R1)**; nếu R1 không có bug, theo **B (Không có lỗi R1)**. Kết quả Round 2/3 vẫn ghi theo thực tế, không đảm bảo sẽ Passed.
3. **Round 2 của phương án A:** chạy lại **toàn bộ case gốc** trên build đã sửa, đồng thời đối chiếu bug cũ và regression. Nếu build/fixture chưa sẵn sàng thì ghi `Blocked`; nếu chưa chạy thì `Not Run`. Không bịa commit sửa hoặc ép Round 2 Passed.
4. **Round 3:** tiếp tục chạy đủ ca gốc, đồng thời có điều kiện hoặc dữ liệu bổ sung để kiểm tra hồi quy và độ bền dữ liệu.
5. **Dữ liệu độc lập mỗi lần:** dùng Trip, Invitation, Fund, Plan và phiên bản dữ liệu mới; hoặc reset có đối soát. Không dùng lại lời mời đã ACCEPTED hoặc khoản đóng đã CONFIRMED để bắt đầu round kế tiếp.
6. **Lưu video + screenshot:** Mỗi round lưu bằng chứng Playwright cho từng phiên Web quan trọng; chụp checkpoint bằng `page.screenshot()` theo mục 4. W01 còn phải có Android evidence hoặc kết quả Android được truy vết bằng Trip/Invitation ID và timestamp. Video không thay cho ảnh; ảnh không thay cho video.
7. **Phân biệt kiểm thử lỗi và tạo điều kiện lỗi:** W05 cố ý `connectionreset`; hành động này **không phải bug**. Chỉ đánh Failed nếu ứng dụng xử lý không đúng Expected Results.
8. **Status theo Excel:** trước khi chạy, hàng W01–W05 đang ghi `Pending` ở Round 1 và các cột Round 2/3 chưa có kết quả. Khi thực thi, dùng `Passed`, `Failed`, `Blocked`, hoặc `Pending/Not Run` theo quy ước nhóm; **không tự gán trạng thái thực thi khi chỉ mới thiết kế**. Một mã Wxx là **một test case**, ba round là ba lượt chạy, không cộng thành 15 test case.

9. **Công cụ và vai trò:** Trang dùng Playwright Test để kiểm thử **Web** trên Chromium cho cả 3 round. Trong **W01**, Trang thực hiện thủ công thao tác xem trước/chấp nhận trên **Android emulator hoặc thiết bị Android thật** bằng tài khoản B để tạo sự kiện tích hợp; ghi `Android action executor (W01): Nguyễn Thị Trang – manual`, thiết bị và phiên bản app. Không ghi đây là kiểm thử tự động Appium nếu thực tế không dùng Appium. **AND01 không bị chỉnh sửa hay suy ra Passed từ lần chạy của Trang.** Các kiểm tra API/DB read-only là bằng chứng đối soát, không thay thế luồng Web hay Android.

### Ma trận công việc

| Test case | Chức năng | Requirement | Số round | Môi trường |
|---|---|---|---|---|
| **W01** | Trang tạo lời mời Web; Trang thao tác Android hỗ trợ W01; quay lại Web kiểm tra membership | **Excel:** `FR-TR03, AC-TR03` (mã cũ, cần nhóm xác nhận); **SRS v1.2:** `FR-TR-02`, `AT-03`, phần lời mời `AT-25`, `BR-06` | 3 | Playwright Test / Chromium + thao tác Android có chứng cứ riêng |
| **W02** | Kiểm soát phiên bản khi hai người chỉnh sửa lịch trình | FR-PL-10 · AT-05 · BR-26 | 3 | Playwright Test / Chromium |
| **W03** | Bật quỹ, xác nhận đích nhận và tạo khoản đóng góp | FR-FIN-01/02 · phần liên quan AT-09 | 3 | Playwright Test / Chromium |
| **W04** | Báo chuyển, từ chối có lý do, báo lại và Holder xác nhận | FR-FIN-02 · phần liên quan AT-09 | 3 | Playwright Test / Chromium |
| **W05** | Khôi phục sau mất phản hồi khi server đã xác nhận khoản đóng | FR-FIN-02 · FR-TR-11 · phần liên quan AT-18 | 3 | Playwright Test / Chromium |

### Bảng tình trạng khi bắt đầu thiết kế

| Ca | Dòng Excel | Round 1 theo file tải lên | Round 2–3 |
|---|---|---|---|
| W01 | `Loi_Moi_Trip!A12:O12` | `Pending`, chỉ có thiết kế | Chưa có kết quả |
| W02 | `Lich_Trinh!A12:O12` | `Pending`, mã **W02** đã đúng | Chưa có kết quả |
| W03–W05 | `Quy_Nhom!A22:O24` | `Pending`, chỉ có thiết kế | Chưa có kết quả |

**Hai phương án A/B thay thế nhau** cho từng ca. Vòng 1 quyết định nhánh phù hợp; nhưng **không biết trước** Round 2/3 Passed hay Failed. Mỗi round phải chạy **đầy đủ bước và E1–E5** của ca gốc; checkpoint và biến thể là yêu cầu thêm, không thay thế.

## 2. Quy trình bắt buộc cho MỌI round

- [ ] Ghi mã ca (`Wxx`), round (`R1`, `R2`, `R3`), phương án (`A`/`B`), ngày giờ, người chạy, Web/Backend commit, phiên bản Chromium.
- [ ] Khởi tạo dữ liệu test mới đúng **Pre-conditions**, ghi Trip/Invitation/Contribution/Plan ID cần thiết.
- [ ] Bật cấu hình video/trace cho Playwright Test trước khi chạy; chụp screenshot checkpoint bằng `page.screenshot()`. Kiểm tra cấu hình artifact **trên commit thực tế** trước khi chạy, xem mục 4.3.
- [ ] Chạy **toàn bộ steps của test case gốc** theo đúng thứ tự.
- [ ] Kiểm tra và ghi rõ **E1, E2, E3, E4, E5**; **chụp ảnh ngay tại từng checkpoint quan trọng** trước khi trạng thái thay đổi; đối chiếu UI và Backend khi cần.
- [ ] Thực hiện **biến thể bổ sung** riêng của round; kiểm tra không ảnh hưởng tới expected gốc.
- [ ] Ghi Actual Result, HTTP/status quan sát được, dữ liệu cuối, kết quả Passed/Failed/Blocked/Not Run, bug ID nếu có.
- [ ] Đóng Playwright context để xuất video, kiểm tra video phát được; kiểm tra đủ ảnh checkpoint, đặt tên đúng thứ tự và cập nhật `manifest.md`/đường dẫn bằng chứng theo round.

---

## 3. Thiết kế chi tiết W01–W05

### W01 — Lời mời tích hợp: Trang kiểm thử Web và tự thao tác Android hỗ trợ W01

**Đối chiếu mã:** `Test Report.xlsx` hiện ghi `[FR-TR03, AC-TR03]`; đó là mã đang có trong workbook, **không tương ứng cách đánh mã của SRS v1.2**. Khi truy vết theo SRS v1.2, nội dung lời mời phù hợp `FR-TR-02 · AT-03 · phần liên quan AT-25 · BR-06`. **Chưa tự thay nội dung Excel hoặc AND01**, nên ghi điểm cần nhóm xác nhận. `BR-06` chỉ hỗ trợ pre-condition về giới hạn thành viên, không có kiểm thử biên trong W01.  
**Pre-conditions:**
- Trip mới đang hoạt động; A là Owner; số thành viên hiện hữu là N và còn dưới giới hạn BR-06; B có tài khoản nhưng chưa có membership đang hoạt động trong Trip. Không có thao tác gia nhập/rời Trip khác trong lúc chạy.
- Web và ứng dụng Android trên emulator/thiết bị dùng **cùng Trip/Invitation/User và cùng API Gateway/backend**. Chạy trên cùng một máy giúp phối hợp thuận tiện **nhưng vẫn phải kiểm tra cấu hình địa chỉ kết nối Android**, không mặc định localhost của emulator là host. Lưu Trip ID, Invitation ID, User ID và mốc thời gian từng checkpoint. B là tài khoản người được mời, **không phải tên tester**.

**Các bước gốc — thực hiện đủ trong cả 3 round:**

1) A đăng nhập trên Web bằng Playwright Test, mở Trip và ghi N; xác minh B chưa có membership hoạt động.
2) A tạo lời mời LINK trên Web. Ghi Invitation ID nếu có; không đưa token/link còn hiệu lực vào artifact hoặc report.
3) Tải lại Web bằng Playwright; xác nhận invitation PENDING, số thành viên vẫn N và B chưa có membership.
4) Trang mở **ứng dụng Android thật** trên emulator/thiết bị được cấu hình chung Gateway, đăng nhập bằng **tài khoản test B**, vào LINK, xem trước lời mời; **chưa chấp nhận**. Chụp màn hình preview và đối soát lần nữa B vẫn chưa có membership.
5) Trang thao tác **chấp nhận đúng một lần trên Android** bằng B; lưu video/ảnh `ANDROID_W01` và ghi `Android action executor: Nguyễn Thị Trang (manual, W01 only)`, phiên bản app, Trip/Invitation/User ID, timestamp. **Không ghi thay người thực thi AND01**.
6) Trang điều khiển phiên A trên Web bằng Playwright, reload và kiểm tra invitation **ACCEPTED**, số thành viên **N+1**, B xuất hiện đúng một lần với role MEMBER.
7) Đối soát read-only Backend: invitation đúng Trip/B; **accepted_member_id** trỏ đúng **membership ID** của B; B có một membership đang hoạt động, `left_at=null`; che thông tin nhạy cảm.

**Expected Results — phải đối chiếu tất cả trong mỗi round:**

E1. Owner tạo được lời mời LINK trên Web và hệ thống lưu một invitation tương ứng. HTTP status được ghi theo response quan sát được/API contract hiện hành; SRS không tự quy định mã `201`.
E2. Trước Android accept, invitation là `PENDING`, số thành viên vẫn N và B có 0 membership hoạt động.
E3. Android chấp nhận đúng một lần; kết quả Android và backend dùng cùng Invitation/Trip/User ID.
E4. Sau Web reload, invitation là `ACCEPTED`, số thành viên là N+1; B có đúng **một membership hoạt động** với role `MEMBER`, `left_at=null`; `accepted_member_id` của Invitation khớp **Membership ID** của B; không có membership trùng.
E5. Web, Android và backend phản ánh cùng một trạng thái cuối. Nếu thiếu Android result/evidence liên kết hoặc không xác minh được cùng backend, ca không đủ điều kiện Passed. Nhánh chấp nhận khi Trip đủ giới hạn thành viên là biến thể riêng, không tự suy rộng từ round happy path.

**Bằng chứng cần có:** Video liên tục trang Web do Playwright ghi; video Android quay riêng (screen recording, không tuyên bố Appium nếu không dùng); screenshot Web trước/sau, screenshot Android preview/accept; trace/JSON của Playwright và backend read-only check đã loại bỏ bí mật. Các minh chứng nối bằng **cùng Trip ID, Invitation ID, User ID, `accepted_member_id`, timestamp**. Người phụ trách/tester W01 là **Trang**; thực tế Trang cũng thao tác Android **chỉ để hoàn thành W01**. Cột/kết quả AND01 của Quyên không được sửa.

**Cách phối hợp khi Trang tự chạy hai nền tảng:** Dùng Web trên Chromium và ứng dụng Android trên emulator/thiết bị; xác minh cả hai truy cập đúng **một Gateway/backend TEST**. Không yêu cầu Quyên cùng LAN và không mở cổng Docker cá nhân công khai. Không truy cập được backend chung, không có acceptance thật hoặc không có bằng chứng nối cùng fixture thì W01 **Blocked** (đã cố chạy nhưng vướng phụ thuộc) hoặc **Pending/Not Run** (chưa chạy). **Kết quả W01 không tự tạo kết quả AND01**.

**Các ảnh checkpoint (mỗi round):**

| Tên ảnh gợi ý | Thời điểm chụp | Bằng chứng / Expected |
|---|---|---|
| `01_members_before.png` | Trước tạo LINK | Số thành viên N; B chưa xuất hiện (E2) |
| `02_invitation_pending.png` | Sau tạo LINK và Web reload | Invitation PENDING; số thành viên N; che token/link (E1–E2) |
| `03_android_preview.png` | Android xem trước, chưa accept | Đúng Trip/người mời; chưa phát sinh membership (E2–E3) |
| `04_android_accepted.png` | Ngay sau Android accept | Kết quả chấp nhận một lần; ghi ID/timestamp (E3) |
| `05_members_after_web_reload.png` | Web reload sau accept | Invitation ACCEPTED; N+1; B đúng vai trò (E4–E5) |
| `06_backend_membership.png` | Sau đối soát read-only | `accepted_member_id` khớp membership ID, một membership của B, role MEMBER, left_at null (E4–E5) |

**Video ở mỗi round:** `W01_Rn_WEB_OWNER_A.webm` quay Web qua Playwright; `W01_Rn_ANDROID_MANUAL_B.mp4` quay riêng ứng dụng Android (định dạng thực tế có thể khác). Ghi đúng `executor: Nguyễn Thị Trang`, `method: manual`, thiết bị/phần mềm. Video Playwright **không tự ghi** màn hình Android.

> **Giới hạn báo cáo:** W01 là **1 ca Web–Android tích hợp**, không phải ca Android AND01. Việc Trang thao tác Android là bước hỗ trợ W01; **phân công AND01 vẫn là Quyên**. Không ghi Quyên đã chạy vòng Android hỗ trợ W01; không cập nhật cột Passed/Failed/Tester của AND01. W01 chỉ Passed khi E1–E5 đều đạt và có evidence thật.

#### Phương án A — Round 1 có lỗi thực tế

| Round | Điểm khác biệt / mục đích | Dữ liệu độc lập | Bổ sung ngoài testcase gốc |
|---|---|---|---|
| **Round 1** | Luồng tích hợp chuẩn; ghi lỗi nếu xảy ra | Trip A-T01 mới, N=1; A Owner, B chưa có membership; Android emulator và Web cùng backend. | Chạy Web bằng Playwright; Trang xem trước và chấp nhận thủ công trên Android bằng B; reload Web/backend và xác minh E1–E5. Nếu thiếu điều kiện truy cập backend hoặc Android thì ghi `Blocked`, giữ evidence Web và nêu checkpoint còn thiếu. |
| **Round 2** | Retest sau fix, giữ nguyên vai trò | Build Web/BE có commit sửa; Trip A-T02 mới, N=1, điều kiện đầu tương đương R1. | Chạy lại toàn bộ W01 với Playwright cho Web và cùng bước Android thủ công của Trang bằng B. Đối chiếu defect cũ và E1–E5. |
| **Round 3** | Regression và tính bền sau đăng nhập lại | Trip A-T03 mới, **N=1 như fixture W01 gốc**; B chưa là thành viên; lời mời mới. | Chạy đầy đủ W01; sau E1–E5, điều hướng sang màn khác, đăng xuất/đăng nhập lại A và đối chiếu lại `ACCEPTED`, membership ID, N+1. |

**Lưu ý phương án A:** Round 1 chỉ ghi `Failed` nếu có lỗi thật. Round 2 gắn Bug ID, link commit đã sửa, video retest. Round 3 bổ sung biến thể regression và vẫn đối chiếu đủ E1–E5.

#### Phương án B — Không có lỗi ở Round 1

| Round | Điểm khác biệt / mục đích | Dữ liệu độc lập | Bổ sung ngoài testcase gốc |
|---|---|---|---|
| **Round 1** | Luồng chuẩn, N=1 | Trip T01 mới; A Owner; B chưa có membership; N=1. | Playwright tạo LINK và ghi PENDING; Trang chấp nhận thủ công một lần trên Android emulator bằng B; Playwright reload và đối soát ACCEPTED/N+1/đúng một membership. |
| **Round 2** | Xác minh sau điều hướng giữa luồng | Trip T02 mới, **N=1 như W01 gốc**; B chưa tham gia; LINK mới. | Chạy đủ Web–Android–Web; sau bước Web có `PENDING`, điều hướng sang trang khác rồi quay lại **trước** khi B chấp nhận; vẫn kiểm tra E1–E5 và N tăng từ 1 lên 2. |
| **Round 3** | Phiên Web mới sau khi chấp nhận | Trip T03 mới, **N=1 như W01 gốc**; LINK mới; browser context riêng cho A. | Chạy đủ W01; Trang chấp nhận thủ công bằng B; sau khi E1–E5 đạt, đóng context A, đăng nhập lại Web ở context mới và đối chiếu Invitation/membership thêm lần nữa. |

**Lưu ý phương án B:** “Không có lỗi” là nhánh thiết kế dự kiến; nếu Round 2 hoặc Round 3 phát hiện lỗi thì vẫn ghi `Failed` và tạo bug, không ép cả ba Passed.

### W02 — Kiểm soát phiên bản khi hai người chỉnh sửa lịch trình

**Mã yêu cầu:** `FR-PL-10 · AT-05 · BR-26`  
**Pre-conditions:**
- Trip độc lập có hai Activity ngày 15/11/2026: “Ăn sáng tại homestay” 08:00–09:00; “Tham quan Quảng trường Lâm Viên” 10:00–11:00. A là Owner, B có Plan edit; hai Playwright browser contexts/phiên Web độc lập cùng đọc Plan version V; lưu ID và mô tả gốc.

**Các bước gốc — thực hiện đủ trong cả 3 round:**

1) A và B mở cùng Plan và cùng version V trong hai phiên Web.
2) A sửa mô tả Activity Ăn sáng thành “Ăn sáng và chuẩn bị lịch trình tham quan”, rồi lưu.
3) Ghi version sau khi A lưu.
4) B KHÔNG tải lại: từ version V cũ sửa mô tả Activity Quảng trường thành “Tham quan và chụp ảnh tại Quảng trường Lâm Viên”, rồi lưu.
5) Ghi phản hồi/xung đột; tải lại cả hai phiên.
6) Đối chiếu version, nội dung, Activity ID, lịch sử/thời gian và Backend.

**Expected Results — phải đối chiếu tất cả trong mỗi round:**

E1. Ban đầu cả A/B đọc cùng version V.
E2. A lưu thành công và Plan tăng version.
E3. B sử dụng bản cũ bị từ chối theo contract quan sát được; nếu response là HTTP `409` thì ghi rõ trong Actual, nhưng `409` không phải mã được SRS quy định độc lập. Không báo lưu thành công sai.
E4. Nội dung A được bảo toàn; nội dung bản nháp B không tự xuất hiện ở Backend.
E5. Hai phiên sau tải lại nhìn thấy dữ liệu mới nhất; không mất/trùng Activity, không thay đổi ngoài ý muốn.

**Bằng chứng cần có:** Ảnh 2 phiên trước/sau; HTTP response của B; Plan version và Activity ID trước/sau; GET Plan/DB read-only; Playwright trace.

**Các ảnh phải chụp (mỗi round):**

| Tên ảnh gợi ý | Thời điểm chụp | Bằng chứng / Expected |
|---|---|---|
| `01_owner_version_V.png` | Owner A trước sửa | Hoạt động, Plan version V (E1) |
| `02_member_version_V.png` | Member B trước sửa | Cùng version V, cùng hai Activity gốc (E1) |
| `03_owner_saved.png` | A lưu thành công | Mô tả A mới, version tăng (E2) |
| `04_member_conflict.png` | B lưu bản V cũ | Thông báo xung đột/HTTP 409, không báo thành công giả (E3) |
| `05_plan_after_reload.png` | Sau tải lại cả hai phiên | Dữ liệu của A còn nguyên; bản nháp B chưa ghi đè; Activity không mất/trùng (E4–E5) |
| `06_backend_version.png` | Khi đối chiếu Backend | Version và Activity ID/nội dung cuối (E4–E5) |

**Video bắt buộc:** `OWNER_A.webm` và `MEMBER_B.webm`, cùng ghi lại quá trình mở Plan, lưu A, thử lưu B, refresh. Thao tác của hai video cần được đồng bộ bằng timestamp trong `manifest.md`.

**Nội dung bắt buộc xuất hiện trong video:** Web 2 phiên A/B trước lưu, A lưu, B bị xung đột; reload và kiểm tra version + Activity.

> **Đối chiếu workbook:** Bản `Test Report.xlsx` tải lên mới nhất đã ghi **W02** ở `Lich_Trinh!A12` (đúng); **không cần sửa**. Các expected E1–E5 trong phần này bám sát Excel; việc giữ/xóa draft B ở UI chỉ cần **ghi nhận thực tế**, không tự xem là tiêu chí lỗi nếu chưa có contract chốt.

#### Phương án A — Round 1 có lỗi thực tế

| Round | Điểm khác biệt / mục đích | Dữ liệu độc lập | Bổ sung ngoài testcase gốc |
|---|---|---|---|
| **Round 1** | Thực thi gốc và xác minh xung đột | Trip A-P01 với 2 Activity chuẩn; A/B version V; A lưu trước. | Chạy đầy đủ W02. Nếu dữ liệu A bị ghi đè, B không bị từ chối, hoặc version không tăng, ghi bằng chứng thật. |
| **Round 2** | Retest sau fix cùng thứ tự A→B | Build mới đã sửa bug thật; Trip A-P02 độc lập; 2 Activity/version đầu sạch. | Chạy LẠI TOÀN BỘ W02 đúng thứ tự A save trước, B stale save sau; kiểm tra điểm lỗi cũ và các E còn lại. |
| **Round 3** | Regression với thêm Activity | Trip A-P03 có 2 Activity mẫu và 1 Activity kiểm soát; quyền/phiên như W02. | Chạy đầy đủ W02; ngoài các E1–E5, kiểm tra Activity thứ ba không bị thay đổi hoặc mất. |

**Lưu ý phương án A:** Round 1 chỉ ghi `Failed` nếu có lỗi thật. Round 2 gắn Bug ID, link commit đã sửa, video retest. Round 3 bổ sung biến thể regression và vẫn đối chiếu đủ E1–E5.

#### Phương án B — Không có lỗi ở Round 1

| Round | Điểm khác biệt / mục đích | Dữ liệu độc lập | Bổ sung ngoài testcase gốc |
|---|---|---|---|
| **Round 1** | Hai người, cùng version, A lưu trước | Trip P01 với đúng hai Activity mẫu; 2 phiên độc lập A và B, đều đọc version V. | Thực hiện nguyên văn trình tự: A lưu Activity 1, B giữ V cũ thử lưu Activity 2, hai phiên reload và đối chiếu. |
| **Round 2** | Có Activity thứ ba không tham gia chỉnh sửa | Trip P02 có hai Activity mẫu và thêm một Activity kiểm soát; A Owner, B edit; cùng version V. | Thực hiện đầy đủ W02 với hai Activity chuẩn; ngoài ra kiểm tra Activity thứ ba không đổi ID/thời gian/nội dung sau xung đột. |
| **Round 3** | Đổi cách tổ chức phiên, kiểm tra dữ liệu sau mở lại | Trip P03 độc lập với hai Activity mẫu; A và B ở hai Playwright browser contexts Chromium/phiên đăng nhập riêng. | Chạy đầy đủ W02; sau khi xác nhận xung đột và reload, đóng/mở lại hai tab rồi kiểm tra version, nội dung và ID một lần nữa. |

**Lưu ý phương án B:** “Không có lỗi” là nhánh thiết kế dự kiến; nếu Round 2 hoặc Round 3 phát hiện lỗi thì vẫn ghi `Failed` và tạo bug, không ép cả ba Passed.

#### Kết quả thực thi W02 — Round 1–3

Tester: Nguyễn Thị Trang (Owner A); Huỳnh Bảo Quyên (Editor B). Phương pháp: Playwright Test trên Chromium, hai phiên Web độc lập, backend của môi trường test riêng. Dữ liệu dùng lịch trình Đà Lạt 15–18/11/2026; địa điểm và hoạt động được chọn theo bộ dữ liệu đã thống nhất cho W02.

**ROUND 1 — TD-W02-R1**

- Trip ID: `0471fa1f-2c31-4209-9007-7a1fe403d4ce`.
- Kết quả: E1 đạt — A và B cùng đọc Plan V3; E2 đạt — A lưu HTTP 200, Plan tăng V3 → V4; E3 đạt — B gửi version cũ V3, nhận HTTP 409 `VERSION_CONFLICT`; E4 đạt — nội dung A được giữ, draft B không được lưu vào backend; E5 đạt — sau reload hai phiên cùng thấy dữ liệu mới nhất, không mất/trùng Activity.
- Bằng chứng: `D:/Study/HK7/pbl6/Wolfari-web/test-results/demo1/20261108173930-96c68fcd/preview/w02-headed-REPORT-WEB-W02-R1-headed/`; gồm video hai phiên, ảnh checkpoint, trace và `W02-conflict.json`.
- Kết luận: **PASSED** — E1–E5 đạt; không phát hiện lỗi sản phẩm.

**ROUND 2 — TD-W02-R2**

- Trip ID: `6a8fddbb-14d5-4f23-b3bb-ceb01b938048`.
- Kết quả: E1 đạt — hai phiên cùng đọc Plan V3; E2 đạt — A lưu HTTP 200, Plan tăng V3 → V4; E3 đạt — B gửi version cũ V3 và nhận HTTP 409 `VERSION_CONFLICT`; E4 đạt — nội dung A không bị ghi đè, draft B không được lưu vào backend; E5 đạt — dữ liệu vẫn đúng sau reload.
- Bằng chứng: `D:/Study/HK7/pbl6/Wolfari-web/test-results/demo1/20261108174047-8c00f55d/preview/w02-headed-REPORT-WEB-W02-R2-headed/`; gồm video hai phiên, ảnh checkpoint, trace và `W02-conflict.json`.
- Kết luận: **PASSED** — kiểm thử lại đạt E1–E5; không phát hiện lỗi sản phẩm.

**ROUND 3 — TD-W02-R3: lần chạy đầu và lần chạy lại**

- Lần chạy đầu — Run `20261108184426-05f8765e`, Trip `6311cfef-7d70-407d-8bd7-06538091164a`: **FAILED ở bước kiểm tra của Playwright** sau khi tạo Activity thứ ba. Backend đã tạo “Dạo hồ Xuân Hương” thành công HTTP 201 cho ngày 16/11/2026, nhưng trang đang lọc ngày 15/11 nên chỉ hiển thị hai Activity. Lượt này dừng trước bước A/B lưu xung đột. Đây là sai lệch ở bước kiểm tra của script, không phải lỗi sản phẩm.
- Bằng chứng lần Failed được giữ tại `D:/Study/HK7/pbl6/Wolfari-web/test-results/demo1/20261108184426-05f8765e/dev/w02-headed-REPORT-WEB-W02-R3-headed/`; có ảnh lỗi, video hai phiên, trace và error context.
- Lần chạy lại — Run `20261109060258-eca3966a`, Trip `2c0bf277-bc26-4aaf-9e1a-22beb65ad83d`: E1 đạt — hai phiên cùng đọc Plan V4 và backend có đủ ba Activity; E2 đạt — A lưu HTTP 200, Plan tăng V4 → V5; E3 đạt — B gửi version cũ V4 và nhận HTTP 409 `VERSION_CONFLICT`; E4 đạt — dữ liệu A được giữ, draft B không lưu, Activity kiểm soát giữ nguyên ID; E5 đạt — hai phiên cùng thấy dữ liệu sau reload, Activity thứ ba hiện đúng ở ngày 16/11 và cả ba Activity hiện trong chế độ “Tất cả”.
- Bằng chứng lần chạy lại: `evidence/W02/R3/`; gồm video hai phiên, ảnh checkpoint, ảnh kiểm tra ngày 16/11 và đủ ba Activity, trace cùng `W02-conflict.json`.
- Kết luận: **PASSED khi chạy lại** — toàn bộ E1–E5 đạt.

**Kết luận W02:** **PASSED sau khi hoàn tất đủ 3 round.** Lần Failed đầu tiên của R3 được ghi lại để truy vết; nguyên nhân là script chưa đổi ngày/bộ lọc khi Activity thứ ba nằm ở 16/11. Không phát hiện lỗi sản phẩm và không sửa mã sản phẩm. Kết quả cùng ghi chú lần Failed đã được cập nhật trong `Test Report.xlsx`, sheet `Lich_Trinh`, hàng W02.

---

### W03 — Bật quỹ, xác nhận đích nhận và tạo khoản đóng góp

**Mã yêu cầu:** `FR-FIN-01 · FR-FIN-02 · phần liên quan AT-09`  
**Pre-conditions:**
- Trip mới chưa có quỹ; A Owner, B Holder khác A, C và D là thành viên hoạt động. Ngân sách TEST=900.000đ; ngân hàng VCB, STK TEST 123456789, tên HOLDER TEST; C phải đóng 200.000đ, D đóng 300.000đ.

**Các bước gốc — thực hiện đủ trong cả 3 round:**

1) A bật quỹ TEST, chọn B làm Holder, nhập ngân sách/đích nhận TEST.
2) B đăng nhập phiên độc lập, mở Quỹ nhóm và xác nhận đích nhận.
3) A tải lại Web, tạo đợt thu gồm hai khoản: C 200.000đ, D 300.000đ.
4) Mở lại danh sách khoản đóng, trạng thái quỹ và lịch sử quỹ.
5) Đối chiếu dữ liệu Backend sau thao tác.

**Expected Results — phải đối chiếu tất cả trong mỗi round:**

E1. Quỹ OPEN với đúng Holder B và đích nhận đã xác nhận.
E2. Có đúng hai khoản của C (200.000đ) và D (300.000đ), đều PENDING.
E3. Số dư thực tế=0đ; số bút toán Ledger=0.
E4. Budget 900.000đ là mục tiêu dự kiến, KHÔNG tự cộng vào số dư quỹ.
E5. Các trạng thái và thông tin vẫn chính xác sau tải lại.

**Bằng chứng cần có:** Ảnh cấu hình/quỹ/khoản thu; HTTP request/response; GET fund/contributions/ledger; dữ liệu môi trường, Playwright trace.

**Các ảnh phải chụp (mỗi round):**

| Tên ảnh gợi ý | Thời điểm chụp | Bằng chứng / Expected |
|---|---|---|
| `01_fund_not_enabled.png` | Trước bật quỹ | Trip chưa bật quỹ (precondition) |
| `02_owner_fund_setup.png` | A nhập và xác nhận | Holder B, budget 900.000đ, đích nhận TEST (E1/E4) |
| `03_holder_confirmed.png` | B xác nhận đích nhận | Holder xác nhận thành công (E1) |
| `04_two_contributions.png` | A tạo đợt thu | C 200.000đ, D 300.000đ, cả hai PENDING (E2) |
| `05_balance_ledger_zero.png` | Sau reload / mở lịch sử | Quỹ OPEN, số dư 0đ, ledger 0 dòng; budget không vào số dư (E3–E5) |
| `06_backend_fund.png` | Khi đối chiếu Backend | Dữ liệu quỹ/khoản đóng/ledger khớp UI (E1–E5) |

**Video bắt buộc:** `OWNER_A.webm` (bật quỹ + tạo khoản) và `HOLDER_B.webm` (xác nhận đích nhận).

**Nội dung bắt buộc xuất hiện trong video:** Web A bật quỹ, B xác nhận đích nhận, A tạo 2 khoản đóng; quỹ OPEN, số dư 0, ledger 0.

> **Lưu ý:** Mỗi lượt chạy phải có dữ liệu riêng hoặc reset; không chỉ nhìn UI.

#### Phương án A — Round 1 có lỗi thực tế

| Round | Điểm khác biệt / mục đích | Dữ liệu độc lập | Bổ sung ngoài testcase gốc |
|---|---|---|---|
| **Round 1** | Thực thi chuẩn, ghi lỗi nếu phát hiện | Trip A-F01 sạch; quỹ chưa bật; budget 900k, C200k/D300k. | Chạy đầy đủ W03; ghi trạng thái, 2 khoản và số dư/ledger sau từng bước để định vị sai khác. |
| **Round 2** | Retest sau fix quỹ mới | Build fix xác định; Trip A-F02 mới, không có quỹ trước khi chạy. | Chạy toàn bộ W03 với input gốc; tái hiện bước lỗi R1, kiểm tra Holder/đích/budget/trạng thái/balance/ledger. |
| **Round 3** | Regression với reload giữa các bước | Trip A-F03 mới, điều kiện W03 đầy đủ; A/B ở 2 Playwright browser contexts Chromium. | Chạy toàn bộ W03, thêm reload sau khi bật quỹ và sau khi B xác nhận, sau tạo khoản. |

**Lưu ý phương án A:** Round 1 chỉ ghi `Failed` nếu có lỗi thật. Round 2 gắn Bug ID, link commit đã sửa, video retest. Round 3 bổ sung biến thể regression và vẫn đối chiếu đủ E1–E5.

#### Phương án B — Không có lỗi ở Round 1

| Round | Điểm khác biệt / mục đích | Dữ liệu độc lập | Bổ sung ngoài testcase gốc |
|---|---|---|---|
| **Round 1** | Luồng chuẩn bật quỹ | Trip F01 chưa có quỹ; A/B/C/D hợp lệ; budget 900k; C 200k, D 300k. | Thực hiện đầy đủ: bật quỹ → Holder xác nhận → Owner tạo đợt thu → đối chiếu quỹ và Ledger. |
| **Round 2** | Xác nhận đích nhận vẫn có hiệu lực sau đăng nhập lại | Trip F02 mới, điều kiện quỹ chưa bật; A/B ở hai context như test gốc, C/D hợp lệ. | Chạy đầy đủ W03; **sau khi Holder B xác nhận destination, B đóng phiên và đăng nhập lại để kiểm tra xác nhận đã lưu**, rồi A refresh và tạo hai nghĩa vụ, tiếp tục kiểm tra E1–E5. |
| **Round 3** | Tải lại giữa mỗi bước | Trip F03 mới, cấu hình TEST đúng W03; A/B có phiên trình duyệt độc lập. | Chạy đủ W03, bổ sung reload sau khi A bật quỹ, sau khi B xác nhận và sau khi tạo hai khoản; đối chiếu từng lần. |

**Lưu ý phương án B:** “Không có lỗi” là nhánh thiết kế dự kiến; nếu Round 2 hoặc Round 3 phát hiện lỗi thì vẫn ghi `Failed` và tạo bug, không ép cả ba Passed.

---

### W04 — Báo chuyển, từ chối có lý do, báo lại và Holder xác nhận

**Mã yêu cầu:** `FR-FIN-02 · phần liên quan AT-09`  
**Pre-conditions:**
- Trip/quỹ OPEN độc lập sau W03 hoặc dữ liệu tương đương: C=200.000đ, D=300.000đ đều PENDING; balance=0đ, Ledger=0; B Holder, C đóng góp đăng nhập hai Playwright browser contexts/phiên Web riêng.

**Các bước gốc — thực hiện đủ trong cả 3 round:**

1) C bấm “Báo đã chuyển TEST” cho 200.000đ; kiểm tra TRANSFER_REPORTED.
2) B tải lại, từ chối khoản C, nhập chính xác “Chưa nhận TEST lần đầu”.
3) C tải lại, kiểm tra khoản PENDING và lý do vẫn còn.
4) C báo đã chuyển lại; kiểm tra TRANSFER_REPORTED và Ledger vẫn 0, balance vẫn 0.
5) B xác nhận đã nhận TEST cho C.
6) Tải lại, đối chiếu khoản C, khoản D, số dư và lịch sử quỹ với Backend.

**Expected Results — phải đối chiếu tất cả trong mỗi round:**

E1. C báo lần 1: TRANSFER_REPORTED.
E2. B từ chối: C về PENDING; lý do “Chưa nhận TEST lần đầu” vẫn hiện sau tải lại.
E3. C báo lần 2: TRANSFER_REPORTED; đến đây balance=0đ và Ledger=0.
E4. B xác nhận: C CONFIRMED; số dư=200.000đ; Ledger đúng một bút toán IN 200.000đ.
E5. D vẫn PENDING; không có bút toán thu trùng.

**Bằng chứng cần có:** Ảnh trạng thái từng bước; lý do sau tải lại; số dư/ledger trước và sau confirm; API/DB; trace.

**Các ảnh phải chụp (mỗi round):**

| Tên ảnh gợi ý | Thời điểm chụp | Bằng chứng / Expected |
|---|---|---|
| `01_before_pending.png` | Trước thao tác | C và D PENDING, balance/ledger 0 (precondition) |
| `02_first_reported.png` | C báo đã chuyển lần đầu | C TRANSFER_REPORTED (E1) |
| `03_holder_rejected.png` | B từ chối | Trạng thái về PENDING, lý do được ghi nhận (E2) |
| `04_reason_after_reload.png` | C tải lại | Vẫn thấy đúng lý do “Chưa nhận TEST lần đầu” (E2) |
| `05_reported_again_zero.png` | C báo lại | C TRANSFER_REPORTED nhưng số dư/ledger vẫn 0 (E3) |
| `06_confirmed_ledger.png` | B xác nhận, reload | C CONFIRMED; 1 dòng IN 200.000đ; số dư 200.000đ; D vẫn PENDING (E4–E5) |

**Video bắt buộc:** `MEMBER_C.webm` (báo lần 1, xem lý do, báo lại) và `HOLDER_B.webm` (từ chối, xác nhận); ảnh chụp chính xác lý do sau reload là minh chứng đặc biệt quan trọng.

**Nội dung bắt buộc xuất hiện trong video:** Web C báo, B từ chối, C xem lý do và báo lại, B xác nhận; ledger chính xác sau reload.

> **Lưu ý:** Mỗi lượt chạy phải có dữ liệu riêng hoặc reset; không chỉ nhìn UI.

#### Phương án A — Round 1 có lỗi thực tế

| Round | Điểm khác biệt / mục đích | Dữ liệu độc lập | Bổ sung ngoài testcase gốc |
|---|---|---|---|
| **Round 1** | Thực thi chuẩn, ghi lỗi nếu phát hiện | Trip A-F04 sạch, B Holder; C200k/D300k PENDING, ledger/balance=0. | Chạy đầy đủ W04, chụp trạng thái trước/sau mỗi bước và reason đúng văn bản. |
| **Round 2** | Retest sau fix, không đổi chuỗi | Build mới fix bug; Trip A-F05 độc lập, trạng thái ban đầu như R1. | Chạy toàn bộ W04 với cùng reason “Chưa nhận TEST lần đầu”; kiểm tra lại lỗi R1 và các trạng thái/ledger. |
| **Round 3** | Regression với phiên Holder mới | Trip A-F06 mới; B/C dùng phiên riêng, cùng hai khoản và reason. | Chạy toàn bộ W04; thêm đăng xuất/đăng nhập Holder B giữa lần C báo lại và B xác nhận. |

**Lưu ý phương án A:** Round 1 chỉ ghi `Failed` nếu có lỗi thật. Round 2 gắn Bug ID, link commit đã sửa, video retest. Round 3 bổ sung biến thể regression và vẫn đối chiếu đủ E1–E5.

#### Phương án B — Không có lỗi ở Round 1

| Round | Điểm khác biệt / mục đích | Dữ liệu độc lập | Bổ sung ngoài testcase gốc |
|---|---|---|---|
| **Round 1** | Luồng chuẩn từ chối/báo lại/xác nhận | Trip F04 độc lập, B Holder; C=200k và D=300k PENDING, số dư/ledger=0. | Thực hiện đầy đủ các bước gốc; ghi snapshot trạng thái và Ledger trước/sau xác nhận. |
| **Round 2** | Người đóng đăng nhập lại sau bị từ chối | Trip F05 mới với cùng hai khoản; B Holder, C người đóng; lý do chính xác “Chưa nhận TEST lần đầu”. | Chạy đầy đủ W04; sau bước từ chối, C đăng xuất/đăng nhập lại rồi kiểm tra chính xác lý do, báo lại và để Holder xác nhận. |
| **Round 3** | Holder đăng nhập lại trước khi xác nhận | Trip F06 mới, tài khoản B/C ở 2 Playwright browser contexts; khoản C/D giống gốc. | Chạy đủ W04; sau khi C báo lại lần hai, B đăng xuất/đăng nhập lại rồi xác nhận C; tải lại cả hai phiên để đối chiếu. |

**Lưu ý phương án B:** “Không có lỗi” là nhánh thiết kế dự kiến; nếu Round 2 hoặc Round 3 phát hiện lỗi thì vẫn ghi `Failed` và tạo bug, không ép cả ba Passed.

#### Kết quả thực thi W04 — Round 1–3

Tester: Nguyễn Thị Trang. Phương pháp: Playwright Test trên Chromium, backend thật, mỗi round dùng fixture Finance cô lập và hai phiên Web chính của Member C và Holder B. Cả ba round đều có `report-web.spec.mjs` ở trạng thái Passed; mỗi round có 4 video role, 4 trace, 6 ảnh checkpoint và JSON đối soát trong thư mục evidence tương ứng.

| Round | Run ID / Trip ID | Kết quả quan sát được | Status | Evidence |
|---|---|---|---|---|
| R1 | `20261108204013-047bc612` / `5f85c76b-60d2-457d-8b26-ade42c65202c` | `PENDING → TRANSFER_REPORTED → PENDING → TRANSFER_REPORTED → CONFIRMED`; lý do `Chưa nhận TEST lần đầu` còn sau reload; C `CONFIRMED`, D `PENDING`, balance `200000`, ledger `1 IN`. | **Passed** | `evidence/W04/R1/manifest.md` |
| R2 | `20261108204440-19c79b03` / `0bce86a4-c4e6-4c34-bdda-d90e055b990d` | Lặp lại đủ E1–E5 trên fixture mới; không có thu trước xác nhận và không có ledger trùng. | **Passed** | `evidence/W04/R2/manifest.md` |
| R3 | `20261108204921-cfe8f40c` / `f61194a0-9dfc-486e-be6a-44556c20181a` | Regression trên fixture mới; cùng chuỗi trạng thái, balance cuối `200000`, đúng một dòng `IN`, D vẫn `PENDING`. | **Passed** | `evidence/W04/R3/manifest.md` |

**Kết luận W04:** **PASSED sau 3/3 round**. Các checkpoint chính gồm `W04-fund-initial.png`, `W04-first-reported.png`, `W04-holder-rejected.png`, `W04-rejection-after-reload.png`, `W04-reported-again-zero.png` và `W04-confirmed-ledger.png`. Kết quả đã được ghi vào `Quy_Nhom!A23:O23` trong `Test Report.xlsx`.

**Giới hạn khi đọc kết quả:** wrapper `demo1-e2e` báo `SOURCE_CHANGED_DURING_RUN` ở bước kiểm tra hash cuối sau khi các assertion W04 đã Passed; status được đối soát theo `results.json` của test canonical và các JSON/evidence đã lưu. Không phát hiện defect sản phẩm trong ba round.

---

### W05 — Khôi phục sau mất phản hồi khi server đã xác nhận khoản đóng

**Mã yêu cầu:** `FR-FIN-02 · FR-TR-11 · phần liên quan AT-18`  
**Pre-conditions:**
- Trip/quỹ TEST RIÊNG, quỹ OPEN; B Holder, C khoản 200.000đ đang TRANSFER_REPORTED, D khoản 300.000đ PENDING; số dư=0đ và Ledger=0; Playwright có thể chặn POST confirm-received tới Gateway thật.

**Các bước gốc — thực hiện đủ trong cả 3 round:**

1) Trong phiên B, intercept đúng POST confirm-received của C: `route.fetch()` gửi đến Gateway thật; xác nhận request được backend xử lý thành công theo contract hiện hành (ghi status thực tế, dự kiến 200 nếu contract xác nhận), rồi `route.abort('connectionreset')` đúng một lần để mô phỏng mất response.
2) B xác nhận C, quan sát thông báo chưa xác định kết quả.
3) Tải lại Web và dùng cơ chế **kiểm tra lại kết quả/recovery hoặc replay hợp lệ có sẵn trên UI**, không tự khẳng định kết quả thất bại. Đối chiếu C, balance, Ledger và lưu ID ledger; bỏ chặn sau lần fault injection.
4) Tài khoản D báo đã chuyển 300.000đ, Holder B xác nhận D.
5) Tải lại Web, đối chiếu C/D, Finance OPEN, số dư 500.000đ và hai dòng IN với Backend.
6) **Thực hiện lại thao tác recovery/replay nếu giao diện có luồng đó, hoặc gửi lại yêu cầu tương ứng theo contract cho phép qua chính luồng Web**; đối chiếu lại các Contribution/Ledger ID và bất biến số dư: **không phát sinh dòng IN mới/không tăng tiền lần hai**. Không tạo replay trực tiếp trái quyền hoặc không đúng contract.

**Expected Results — phải đối chiếu tất cả trong mỗi round:**

E1. Sau khi Backend đã xử lý nhưng Web bị mất phản hồi, Web **không kết luận chắc chắn sai là thành công/thất bại**, đồng thời cung cấp cách xác minh/recovery theo UI hiện có. Ghi chính xác thông báo thực tế, không buộc ứng dụng dùng một câu chữ chưa được SRS chốt.
E2. Sau kiểm tra lại, C `CONFIRMED`, số dư đúng **200.000 VND**, đúng **một** bút toán IN; **ledger ID không đổi khi replay**.
E3. Sau khi D báo chuyển và B xác nhận, C/D đều `CONFIRMED`, quỹ `OPEN`, số dư **500.000 VND**.
E4. Ledger có đúng **hai dòng IN** 200.000 và 300.000 VND; không có dòng trùng hoặc tăng số dư hai lần.
E5. **Thực thi lại recovery/replay hợp lệ không tạo tác động nghiệp vụ trùng**. `connectionreset` có chủ đích chỉ là fault injection, không tự là lỗi sản phẩm.

**Bằng chứng cần có:** Trace Playwright route.fetch -> HTTP 200 -> abort; UI trước/sau đối soát; GET balance/ledger; 2 ID dòng IN; ảnh sau reload.

**Các ảnh phải chụp (mỗi round):**

| Tên ảnh gợi ý | Thời điểm chụp | Bằng chứng / Expected |
|---|---|---|
| `01_initial_state.png` | Trước fault injection | C REPORTED, D PENDING, balance=0, ledger=0 (precondition) |
| `02_uncertain_result.png` | Ngay sau `connectionreset` | UI thể hiện **chưa xác định được kết quả / cần kiểm tra lại**, ghi câu chữ thực tế (E1) |
| `03_reconciled_C.png` | Sau recovery / kiểm tra lại | C CONFIRMED, 1 IN 200.000đ, lưu ledger ID (E2) |
| `04_D_reported.png` | D báo đã chuyển | D TRANSFER_REPORTED (bước gốc) |
| `05_final_balance.png` | B xác nhận D, reload | Balance 500.000đ, C/D CONFIRMED (E3) |
| `06_final_ledger.png` | Mở lịch sử quỹ | Đúng 2 IN: 200.000đ và 300.000đ, không trùng (E4) |
| `07_replay_no_duplicate.png` | Sau chạy lại recovery/replay | Ledger ID và số dư **không đổi**, không phát sinh IN thứ ba (E5) |
| `08_fault_trace.png` | Từ trace/log sau test | Ghi response backend thành công theo contract, sau đó response bị abort; lọc token/cookie (điều kiện fault) |

**Video bắt buộc theo thiết kế bằng chứng:** `HOLDER_B.webm` ghi confirm, sự cố phản hồi, đối soát, confirm D và replay; `MEMBER_D.webm` ghi D báo chuyển. Bổ sung **trace/log** chứng minh request đã được Backend xử lý thành công trước khi abort (video Web một mình không chứng minh việc đó).

**Nội dung video:** B xác nhận trong tình huống mất HTTP response, UI không kết luận sai, recovery, D báo/B xác nhận, kiểm tra ledger và chạy lại recovery/replay hợp lệ; số dư và ledger **không bị nhân đôi**.

> **Lưu ý:** Không dùng lại Trip quỹ đã xác nhận; chỉ Failed nếu app xử lý sai sự cố mạng được tạo chủ động.

#### Phương án A — Round 1 có lỗi thực tế

| Round | Điểm khác biệt / mục đích | Dữ liệu độc lập | Bổ sung ngoài testcase gốc |
|---|---|---|---|
| **Round 1** | Fault injection chuẩn, ghi BUG nếu app xử lý sai | Trip A-F07 riêng; C REPORTED 200k/D PENDING 300k, ledger=0. | Chạy đầy đủ W05 với route.fetch→200→abort một lần; ghi response server, UI, đối soát và Ledger. |
| **Round 2** | Retest sau fix và đối soát | Build mới có fix bug thật; Trip A-F08 sạch, đúng các trạng thái đầu. | Chạy LẠI TOÀN BỘ W05, cùng cách fault injection; kiểm chứng xử lý lỗi đã sửa và số dư/2 Ledger IN. |
| **Round 3** | Regression với phiên mới sau khôi phục | Trip A-F09 mới; B Holder, C/D như W05. | Chạy đầy đủ W05; sau đối soát và sau xác nhận D, mở Playwright browser context Chromium mới để kiểm tra quỹ và sổ thu. |

**Lưu ý phương án A:** Round 1 chỉ ghi `Failed` nếu có lỗi thật. Round 2 gắn Bug ID, link commit đã sửa, video retest. Round 3 bổ sung biến thể regression và vẫn đối chiếu đủ E1–E5.

#### Phương án B — Không có lỗi ở Round 1

| Round | Điểm khác biệt / mục đích | Dữ liệu độc lập | Bổ sung ngoài testcase gốc |
|---|---|---|---|
| **Round 1** | Mất response sau HTTP 200: luồng chuẩn | Trip F07 tách biệt; C 200k TRANSFER_REPORTED, D 300k PENDING; balance/ledger=0; B Holder. | Làm đầy đủ route.fetch→200→abort('connectionreset') một lần; đối soát C; D báo rồi B xác nhận; kiểm tra Ledger. |
| **Round 2** | Phiên độc lập sau đối soát | Trip F08 mới, đúng trạng thái ban đầu W05; B Holder dùng Playwright browser context Chromium khác, cùng Gateway thật. | Chạy đầy đủ W05 theo thứ tự chuẩn; SAU khi kết thúc đầy đủ, mở phiên B mới, xem lại C/D và Ledger. |
| **Round 3** | Recovery bền qua reload bổ sung | Trip F09 mới, đúng trạng thái C/D như W05; fault chỉ một lần. | Chạy đầy đủ **6 bước W05**, thêm reload trước thao tác recovery hợp lệ; sau bước replay, mở lại trang và đối chiếu **ledger ID + balance không đổi**. |

**Lưu ý phương án B:** “Không có lỗi” là nhánh thiết kế dự kiến; nếu Round 2 hoặc Round 3 phát hiện lỗi thì vẫn ghi `Failed` và tạo bug, không ép cả ba Passed.

---

## 4. Quy định lưu **video quá trình và ảnh tại các bước cần thiết**

### 4.1. Quy tắc bắt buộc

- **Video:** Một video độc lập cho mỗi phiên/role ở mỗi round; ghi liên tục từ lúc bắt đầu các bước UI đến khi hoàn tất đối chiếu. Với 2 phiên Web, lưu 2 video và timestamp của các sự kiện cần ghép. Video Playwright ghi **nội dung trang Web**, không tự ghi cửa sổ Chromium/desktop hoặc màn hình Android; Android chỉ quay riêng khi cần và phải ghi rõ video đó là thao tác thủ công của Trang trong W01.
- **Screenshot:** Chụp tại **các checkpoint** trong từng bảng W01–W05 ở mục 3, ngay sau khi trạng thái xuất hiện. Ảnh phải thể hiện đủ thông tin có liên quan, không cần chụp lại mọi cú click. Dùng tên `01_...`, `02_...` để khớp thứ tự bước.
- **Ảnh lỗi:** Nếu một expected sai, chụp ảnh **ngay khi phát hiện**, ghi cả lỗi/thông báo và trạng thái thực tế; bổ sung ảnh request/response hoặc console khi cần. Không đợi đến cuối round.
- **Backend:** Kết quả đếm membership, Plan version, balance, ledger phải có bằng chứng API/DB read-only bổ sung. Có thể lưu JSON đã che dữ liệu nhạy cảm hoặc ảnh chụp kết quả đối soát.
- **Độc lập round:** Cả video lẫn ảnh **cần tạo mới** khi chạy R1/R2/R3; không tái sử dụng video hoặc ảnh từ round khác. Kết quả Passed/Failed chỉ được ghi theo lần chạy thật.
- **Quyền riêng tư:** Không đưa mật khẩu, cookie, bearer token, mã LINK mời còn hiệu lực hay tài khoản ngân hàng thật vào video, ảnh, trace công khai; sử dụng dữ liệu TEST và lọc/che bằng chứng trước khi chia sẻ. Nếu trace chứa dữ liệu nhạy cảm, chỉ lưu ở vị trí giới hạn quyền truy cập.
- **Kết thúc:** Đóng browser context để xuất video `.webm`; kiểm tra video phát được, ảnh mở được, các mốc chụp và link nằm đúng trong `manifest.md`.

### 4.2. Cấu trúc thư mục theo test case và round

```text
evidence/
├── W01/
│   ├── R1/
│   │   ├── videos/
│   │   │   ├── W01_R1_OWNER_A.webm
│   │   │   └── W01_R1_ANDROID_MANUAL_B.<webm-or-mp4>
│   │   ├── screenshots/
│   │   │   ├── 01_members_before.png
│   │   │   ├── 02_invitation_pending.png
│   │   │   ├── 03_android_preview.png
│   │   │   ├── 04_android_accepted.png
│   │   │   ├── 05_members_after_web_reload.png
│   │   │   └── 06_backend_membership.png
│   │   ├── trace.zip
│   │   ├── backend-checks.json
│   │   └── manifest.md
│   ├── R2/
│   └── R3/
├── W02/
│   ├── R1/  # videos OWNER_A/MEMBER_B và screenshots theo bảng W02
│   ├── R2/
│   └── R3/
├── W03/   # videos OWNER_A, HOLDER_B; ảnh setup/confirm/ledger
├── W04/   # videos MEMBER_C, HOLDER_B; ảnh trạng thái/lý do/ledger
└── W05/   # videos HOLDER_B, MEMBER_D; ảnh mất phản hồi/đối soát
```

> Đây là **cấu trúc đích đề xuất**. Video của Playwright Test mặc định xuất vào `test-results/`; cần sao chép/đặt tên sau khi chạy hoặc cấu hình `outputDir` tương ứng. Không mặc định coi video sẽ nằm đúng cây thư mục trên nếu chưa có thao tác tổ chức file.

### 4.3. Cấu hình Playwright (Chromium + video + trace)

Đoạn cấu hình sau là **mẫu**; trước khi dùng, kiểm tra `playwright.demo1.config.ts` hoặc file config thực tế của **đúng phiên bản repo đang chạy**. Tài liệu hướng dẫn trước có ghi một cấu hình lịch sử đặt `trace/screenshot/video: off`, nhưng **bốn tài liệu đính kèm không chứa cấu hình repo hiện hành**, vì vậy không mặc định trạng thái đó vẫn đúng. Chỉ kết luận có video/trace sau khi kiểm tra tệp đã được xuất thật.

```ts
// playwright.config.ts — cấu hình dùng cho nhóm kiểm thử Web
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  outputDir: './test-results',
  use: {
    browserName: 'chromium',
    viewport: { width: 1440, height: 900 },
    video: 'on',         // lưu video khi chạy bất kể Passed/Failed
    trace: 'on',         // lưu trace cho từng lần chạy
    screenshot: 'on',    // ảnh bổ sung; KHÔNG thay thế ảnh checkpoint thủ công
  },
});
```

**Quan trọng:** `screenshot: 'on'` không tự chụp mọi bước quan trọng. Muốn có ảnh bằng chứng đúng từng trạng thái, phải gọi `page.screenshot()` tại checkpoint **trước khi chuyển bước**.

### 4.4. Helper chụp screenshot tại checkpoint

```ts
// tests/helpers/evidence.ts
import { test, type Page, type TestInfo } from '@playwright/test';
import fs from 'node:fs/promises';
import path from 'node:path';

export async function checkpoint(
  page: Page,
  testInfo: TestInfo,
  fileName: string,
  description: string,
) {
  await test.step(`Evidence: ${description}`, async () => {
    const target = testInfo.outputPath('screenshots', fileName);
    await fs.mkdir(path.dirname(target), { recursive: true });
    await page.screenshot({ path: target, fullPage: true });
    await testInfo.attach(description, { path: target, contentType: 'image/png' });
  });
}
```

Cách gọi trong test thật (sau khi đã thao tác và **assert** điều kiện):

```ts
// Ví dụ trong W04 — không phải test W04 hoàn chỉnh
await expect(contributionStatus).toHaveText('TRANSFER_REPORTED');
await checkpoint(pageC, testInfo, '02_first_reported.png', 'C báo chuyển lần đầu');

// Sau B từ chối và C tải lại: chụp ngay lý do, trước khi báo lại
await expect(rejectionReason).toContainText('Chưa nhận TEST lần đầu');
await checkpoint(pageC, testInfo, '04_reason_after_reload.png', 'Lý do từ chối còn sau reload');
```

> Trong đoạn ví dụ trên, `contributionStatus`, `rejectionReason`, `pageC`, `testInfo` là biến/locator cần được khai báo trong file test thực tế. Không sao chép hai lời gọi này như một bài test chạy độc lập.

**Nhiều browser context Chromium:** Nếu dùng fixture `context` và `page` mặc định, Playwright Test quản lý video theo `use.video`. Với context tự tạo qua `browser.newContext()`, cần bật `recordVideo` cho từng context, sau đó `await context.close()` để ghi xong video. Không mặc định video của context tự tạo được lưu chỉ vì đã bật `use.video`. Browser context Chromium là phiên Web tách biệt, không phải ứng dụng Android.

**W01 Android evidence:** Mỗi manifest ghi `Android account under test: B`, `Android action executor: Nguyễn Thị Trang (manual, W01 only)` **khi Trang thực sự thao tác**, API level/thiết bị, app version, Trip/Invitation/User ID và timestamps. Cột **Related case: AND01 (assigned to Quyên; independently reported; not updated here)** giúp truy vết phân công nhưng không dùng một kết quả AND01 khác fixture để chứng minh W01. Emulator phải được kiểm tra kết nối Gateway; không mở Docker cá nhân công khai.

### 4.5. Mẫu `manifest.md` cho MỖI round

```md
# Evidence W04 — Round 2
- Phương án: A / B
- Tester: Nguyễn Thị Trang
- Ngày giờ chạy: ... (Asia/Ho_Chi_Minh)
- Web commit / Backend commit: ... / ...
- Chromium version / Playwright version: ... / ...
- Trip ID / Test Data ID: ...
- Status: Not Run | Passed | Failed | Blocked
- Bug ID / Fix commit (nếu có): ...
- W01 Android action executor / manual or automated / device: ... (N/A với W02-W05)

## Video quá trình
- [ ] MEMBER_C: videos/W04_R2_MEMBER_C.webm
- [ ] HOLDER_B: videos/W04_R2_HOLDER_B.webm
- W01 only: Android manual evidence path; name the actual executor and link the same fixture IDs.

## Ảnh checkpoint
- [ ] 01_before_pending.png
- [ ] 02_first_reported.png
- [ ] 03_holder_rejected.png
- [ ] 04_reason_after_reload.png
- [ ] 05_reported_again_zero.png
- [ ] 06_confirmed_ledger.png

## Bằng chứng khác
- [ ] trace.zip
- [ ] backend-checks.json / API read-only
- [ ] HTTP / console log cần thiết (đã che dữ liệu nhạy cảm)

## Expected vs Actual
- E1: ...
- E2: ...
- E3: ...
- E4: ...
- E5: ...
- Kết luận: ...
```

### 4.6. Checklist đóng một round

- [ ] Chạy đầy đủ bước gốc và đủ E1–E5; ghi Actual cho từng E.
- [ ] Video ghi được quá trình của **tất cả phiên quan trọng**, phát lại kiểm tra được.
- [ ] Screenshot đầy đủ checkpoint thuộc test case, kèm thêm ảnh tại điểm sai nếu Failed.
- [ ] Trace/log và dữ liệu Backend đối soát được, đã che thông tin nhạy cảm.
- [ ] Có tên file, timestamp, Trip/Test Data ID, commit, trạng thái và đường dẫn evidence.
- [ ] Round tiếp theo dùng dữ liệu mới hoặc reset hợp lệ; lưu bằng chứng độc lập.

## 5. Mẫu ghi kết quả một round (copy và điền khi chạy thật)

```md
### Wxx — Round n — Phương án A/B
- Tester: Nguyễn Thị Trang
- Thời điểm: YYYY-MM-DD HH:mm (Asia/Ho_Chi_Minh)
- Web commit / Backend commit: ... / ...
- Playwright / Chromium version: ... / ...
- Trip ID / dữ liệu đầu: ...
- Bug ID (nếu có): ...
- Status: Not Run | Passed | Failed | Blocked

**Kết quả E1–E5:**
- [ ] E1: Expected ... | Actual ...
- [ ] E2: Expected ... | Actual ...
- [ ] E3: Expected ... | Actual ...
- [ ] E4: Expected ... | Actual ...
- [ ] E5: Expected ... | Actual ...

**Biến thể round đã thực hiện:** ...
**Video Web:** evidence/Wxx/Rn/videos/...
**W01 Android action executor/method/device + evidence reference (nếu áp dụng):** ...
**Screenshots checkpoint (liệt kê đủ ảnh thực tế):** evidence/Wxx/Rn/screenshots/...
**Manifest:** evidence/Wxx/Rn/manifest.md
**Trace / Network / Backend evidence:** ...
**Kết luận và giới hạn:** ...
```

## 6. Mẫu Bug Report (chỉ điền khi phát hiện lỗi thật)

```md
Bug ID: BUG-Wxx-nnn
Test Case / Round phát hiện: Wxx / R1
Severity: ...
Mô tả: ...
Pre-condition: ...
Các bước tái hiện: 1) ... 2) ... 3) ...
Expected Result: ...
Actual Result: ...
Web/BE commit phát hiện: ...
Video R1 / Screenshot / Trace: ...
Trạng thái sửa lỗi: Open | In Progress | Fixed | Retest Failed | Closed
Commit sửa và ngày sửa (nếu có): ...
Round 2 — Kết quả retest + video: ...
Round 3 — Kết quả regression + video: ...
```

## 7. Các điểm cần sửa/đối chiếu với tài liệu nhóm

- **Mã W02:** Trong **Test Report tải lên hiện tại**, `Lich_Trinh!A12` đã là **W02**, không còn trùng W01. Giữ nguyên.
- **Các round không tạo thêm mã ca:** 5 test case × 3 round = tối đa 15 lượt chạy thực tế cho phạm vi Trang; W01 có hai client nhưng vẫn là một test case, số ca thiết kế vẫn là 5.
- **Cần đảm bảo điều kiện tiên quyết:** W05 cần Quỹ TEST độc lập với C=`TRANSFER_REPORTED`, D=`PENDING`, balance=0, ledger=0; không thể tái dùng trạng thái sau W04.
- **W01 Android:** Trang thao tác Android **trong lượt W01** bằng tài khoản test B trên cùng fixture/backend, lưu bằng chứng Android và Web riêng; **chỉ cập nhật W01**, không sửa AND01. Người chạy Android thật phải được ghi đúng trong W01 (không ghi Quyên nếu Quyên không chạy).
- **Mã requirement W01:** Excel hiện để `[FR-TR03, AC-TR03]`; SRS v1.2 dùng `FR-TR-02` cho lời mời. Để truy vết chuẩn cần nhóm xác nhận mã; không sửa hàng AND01 của Quyên từ tài liệu này.
- **Kịch bản W05:** Excel hiện yêu cầu thêm bước 6 và E5 chống xử lý lặp. Markdown này đã bao gồm, kể cả checkpoint `07_replay_no_duplicate.png`.
- **Kết quả thực thi:** Phần lớn tài liệu Markdown vẫn là **thiết kế 2 phương án A/B cho 3 round**. W02 đã chạy đủ R1–R3, gồm một lần Failed ở bước kiểm tra script và lần chạy lại Passed; kết quả/evidence nằm ở mục “Kết quả thực thi W02”, `evidence/W02/` và hàng W02 của `Lich_Trinh` trong `Test Report.xlsx`. W04 đã chạy đủ R1–R3, có `Passed`/ngày/evidence trong `evidence/W04/` và đã cập nhật `Quy_Nhom!A23:O23`; W01, W03 và W05 chỉ được coi là đã chạy khi có evidence tương ứng.
- **Video & ảnh:** Với mỗi Wxx/Rn, phải có video của từng phiên Web quan trọng và ảnh **ngay ở checkpoint**. Ảnh thiếu tại bước bị lỗi phải chụp bổ sung ngay, không ghép lại từ round khác.

## 8. Tài liệu tham chiếu

- [Test Report.xlsx](https://docs.google.com/spreadsheets/d/1Sk4HDcL4PGpLv2QirUEs4Y4Gn2Ut8G3M/edit?gid=1747263058)
- [Software Test Documentation.docx](https://docs.google.com/document/d/1Y6GoZPLxku5uJSM-1_fd9LuKEdyEmh9f/edit)


## 9. Ghi chú phương pháp về hai loại bằng chứng

- **Video** chứng minh trình tự thao tác và diễn biến UI trong phiên chạy; cần quay từ khi bắt đầu đến khi đã xác minh kết quả cuối. Video Playwright chỉ ghi trang Web, không quay app Android hay màn hình desktop; video Android phải do executor Android cung cấp riêng. Video không thay cho API/DB assertion.
- **Ảnh screenshot** chứng minh rõ các trạng thái ngắn hạn (PENDING, lý do từ chối, thông báo mất phản hồi, version/ledger), dễ trích dẫn trong bài báo cáo và dễ đối chiếu các vòng.
- **Kết quả test trong Excel** nên có đường dẫn tới thư mục round hoặc manifest, cùng vài ảnh minh chứng nổi bật; tránh dán tất cả ảnh trực tiếp vào một ô Excel.
- Nếu một ca phải dừng sớm vì Blocked hoặc Failed khiến các bước sau không thể chạy, ghi rõ bước chưa thực hiện và thiếu Expected nào; không tạo/ghép bằng chứng để thể hiện đã hoàn thành đủ các bước.
