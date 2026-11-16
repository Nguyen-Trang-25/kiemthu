# Hướng dẫn làm bài kiểm thử PBL6 từ đầu - Phần Web của Trang

Tài liệu này hướng dẫn Trang thực hiện **chỉ 5 test case Web W01–W05** của Wolfari, đối chiếu với **bản `Test Report.xlsx` mới tải lên**, `Software Test Documentation (2).docx` và `Wolfari_SRS_v1.2(3).docx`. Không sửa test case, trạng thái hoặc bằng chứng của thành viên khác. Tài liệu chỉ hướng dẫn — **không xác nhận đã chạy/đã sửa bug**.

## 1. Hiểu yêu cầu bài cuối kỳ

Mục tiêu bài làm không chỉ là viết danh sách test case. Cần chứng minh:

1. Yêu cầu nào của PBL6 được kiểm thử.
2. Vì sao ca kiểm thử được thiết kế như vậy.
3. Môi trường và dữ liệu nào đã được dùng.
4. Ca nào thực sự chạy, actual result là gì, evidence ở đâu.
5. Lỗi nào được phát hiện, retest ra sao và kết luận còn giới hạn gì.

Bộ hồ sơ phần Trang gồm:

- Excel: test cases, trạng thái và nhật ký chạy Web.
- Word: kế hoạch, chiến lược, môi trường, truy vết, kết quả và phân tích.
- Evidence: **video toàn bộ luồng**, ảnh tại các checkpoint trọng yếu, trace/log Playwright, đối soát backend, run ID và defect/retest (nếu có).

Baseline nghiệp vụ là Wolfari_SRS_v1.2.docx. SRS đang là bản dự thảo, vì vậy kết luận phải ghi rõ là chờ phê duyệt SRS.

## 2. Đọc tài liệu theo thứ tự

1. course-materials/0.KiemThuPhanMem_HTDN.pdf: mục tiêu học phần, CLO, quy trình và nội dung cần thể hiện.
2. Các bài giảng về quy trình, SDLC, kiểm thử tĩnh, kỹ thuật thiết kế test và đánh giá.
3. Wolfari_SRS_v1.2.docx: yêu cầu nghiệp vụ và acceptance criteria làm test oracle.
4. Software Test Documentation.docx: kế hoạch và phân công hiện có.
5. Test Report.xlsx: cấu trúc test case và các sheet của nhóm.
6. Source/runbook Web và Backend: cách dựng môi trường và test harness.

Khi đọc SRS, đánh dấu cho mỗi yêu cầu: mã yêu cầu, actor/role, điều kiện đầu, luồng chính, luồng lỗi, trạng thái dữ liệu và tiêu chí đo được. Nếu SRS thiếu hoặc mâu thuẫn thì ghi câu hỏi/giới hạn; không tự suy diễn expected result.

## 3. Nắm lý thuyết trước khi thiết kế

### 3.1. Quy trình kiểm thử

Làm theo chu trình:

1. Phân tích cơ sở kiểm thử.
2. Lập kế hoạch: scope, objective, strategy, resource, schedule, entry/exit criteria.
3. Thiết kế test case và test data.
4. Chuẩn bị môi trường và fixture.
5. Thực thi, ghi actual result và evidence.
6. Lập defect/retest.
7. Đánh giá metrics và viết report.

### 3.2. Mức và loại kiểm thử

- Unit: kiểm tra đơn vị/hàm.
- Integration: kiểm tra tương tác giữa module/dịch vụ/client.
- System/Web E2E: kiểm tra qua UI, Gateway và backend thật.
- Acceptance: xác nhận tiêu chí nghiệp vụ.
- Functional: kiểm tra hành vi nghiệp vụ.
- Non-functional: kiểm tra hiệu năng, bảo mật, usability và thuộc tính chất lượng.
- Automated/manual mô tả cách thực hiện, không thay thế cho mức kiểm thử.

Phần Trang là **W01–W05**: Playwright Test trên Chromium tự động phần Web. **W01 là ca tích hợp Web–Android**: Trang thao tác Android bằng **tài khoản test B** (manual trên emulator/thiết bị) để tạo sự kiện chấp nhận, rồi Web/backend đối soát trên **cùng Trip/Invitation/User**. Đây là **bước hỗ trợ của W01**, không phải ca AND01. **AND01 vẫn do Quyên phụ trách và báo cáo riêng; Trang không sửa các ô AND01**. Các kiểm tra API/backend read-only chỉ là bằng chứng đối soát.

### 3.4. Công cụ đúng theo Software Test Documentation

Software Test Documentation phân công **Playwright (Chromium)** cho kiểm thử tự động giao diện Web của Trang. Khi triển khai bằng mã nguồn, gọi đúng tên **Playwright Test (`@playwright/test`)**; Chromium là browser engine được Playwright khởi chạy. Chỉ gọi là Google Chrome nếu run thực tế dùng đúng binary Google Chrome.

Software Test Documentation giao **AND01–AND05 cho Quyên** và W01–W05 cho Trang. Khi Trang chạy W01 một mình, Trang **tự thao tác Android** ở bước xem trước/chấp nhận với tài khoản test B, **ghi Android action executor là Trang** trong hồ sơ W01; **không sửa, không công bố thay kết quả AND01 của Quyên**. Với lượt W01, Web và Android phải truy cập **cùng Gateway/backend/fixture**; thiếu acceptance Android hoặc evidence khớp thì W01 không thể Passed. Playwright chỉ điều khiển Web; thao tác Android thủ công cần video/screenshot Android riêng. Chỉ ghi Appium nếu thực sự dùng Appium.

### 3.3. Kỹ thuật thiết kế test

- Equivalence Partitioning (EP): chia miền đầu vào thành các lớp hợp lệ/không hợp lệ.
- Boundary Value Analysis (BVA): kiểm tra min-1, min, min+1, max-1, max, max+1 khi có biên.
- Decision Table: liệt kê tổ hợp điều kiện và hành động.
- State Transition Testing: mô hình hóa trạng thái, sự kiện và chuyển trạng thái.
- White-box: statement coverage đo câu lệnh; decision/branch coverage đo nhánh điều kiện.
- Static testing: review SRS/test case/code hoặc static analysis mà không chạy chức năng.

Không gán EP/BVA coverage cho 5 ca hiện tại nếu không có phân vùng và biên được thiết kế riêng. Các ca này chủ yếu là scenario/integration, concurrency, state-transition và recovery.

### 3.5. Risk, defect và metrics

- Ưu tiên test theo khả năng xảy ra và mức ảnh hưởng.
- Severity mô tả tác động; priority mô tả mức khẩn cấp.
- Defect report cần ID, môi trường, precondition, steps, expected, actual, evidence, severity/priority, status và retest.
- Execution rate = (Passed + Failed) / tổng số ca.
- Pass rate = Passed / (Passed + Failed).
- Blocked và Not Run không phải Passed.
- Mẫu số bằng 0 thì ghi Chưa có dữ liệu.

## 4. Chốt phạm vi và truy vết W01-W05

| ID | Truy vết | Mục tiêu |
|---|---|---|
| W01 | **Workbook:** `FR-TR03, AC-TR03` (cần xác nhận mã); **SRS v1.2:** `FR-TR-02`, `AT-03`, phần liên quan `AT-25`, `BR-06` | Owner tạo LINK trên Web; **Trang thao tác Android hỗ trợ W01** với B; Web reload xác minh ACCEPTED, N+1, một membership, `accepted_member_id` khớp. **Không cập nhật AND01**. |
| W02 | FR-PL-10, AT-05, BR-26 | Hai phiên sửa Plan cùng version; phiên gửi version cũ bị từ chối, dữ liệu mới không bị ghi đè |
| W03 | FR-FIN-01/02, AT-09 | Bật quỹ; Owner khác Holder; Holder xác nhận đích nhận; tạo 200.000/300.000 VND; số dư đầu 0 |
| W04 | FR-FIN-02, AT-09 | PENDING -> TRANSFER_REPORTED -> PENDING -> TRANSFER_REPORTED -> CONFIRMED; đúng một IN 200.000 |
| W05 | FR-FIN-02, FR-TR-11, AT-18 | Mất phản hồi sau commit; recovery/replay không tạo trùng; tổng 500.000 và đúng hai IN |

Mỗi ca phải có đường truy vết: SRS/AT -> test condition -> test case -> evidence -> defect/retest -> kết luận.

**Sai khác mã requirement phải công khai:** `Test Report.xlsx` ghi `FR-TR03, AC-TR03`, trong khi **SRS v1.2** mô tả chức năng lời mời tại `FR-TR-02` (và acceptance liên quan). Đây là **điểm cần nhóm xác nhận** để cập nhật W01; không được viện dẫn `FR-TR-03` của SRS như yêu cầu lời mời vì mã đó nói về chức năng khác. Tuyệt đối không sửa hàng **AND01** khi bạn chỉ được sửa W01.

### 4.1. Tình trạng 5 ca trong Test Report bản tải lên

| Test case | Sheet/ô | Round 1 trong Excel | Round 2–3 | Quy tắc sử dụng |
|---|---|---|---|---|
| W01 | `Loi_Moi_Trip!A12:O12` | `Pending` | Chưa có kết quả | **Chỉ sửa W01**; giữ nguyên hàng `AND01` ở dòng kế tiếp của cùng sheet |
| W02 | `Lich_Trinh!A12:O12` | `Pending` | Chưa có kết quả | Nội dung xung đột Plan đã đúng mã `W02` |
| W03–W05 | `Quy_Nhom!A22:O24` | `Pending` | Chưa có kết quả | Dữ liệu/fixture tách biệt; không lấy W04 làm điều kiện cho W05 |

**Lưu ý:** File thiết kế ba round là **tài liệu phụ trợ**, không làm các round từ `Pending` thành `Passed`. Mỗi round có video và ảnh riêng, gắn Run ID/Test Data/Backend commit. Các ô AND01–AND05 của Quyên và Unit/API/Performance của người khác **không được thay đổi trong phần việc của Trang**.

## 5. Thiết kế test case trước khi chạy

Cho từng ca, điền:

1. Test case ID và SRS/AT liên quan.
2. Objective, technique và lý do chọn technique.
3. Preconditions, actor/role và fixture riêng.
4. Test data ID và dữ liệu cần đối chiếu.
5. Các bước thao tác.
6. Expected result sau từng bước.
7. Rủi ro, dependency và giới hạn.

Expected result phải đo/quan sát được: UI, HTTP/API, trạng thái, version, balance, membership hoặc ledger count. Không viết “hệ thống hoạt động đúng”.

## 6. Chuẩn bị mã nguồn và môi trường

Tại repo Web, mở PowerShell:

    cd D:\Study\HK7\pbl6\Wolfari-web
    git status --short --branch
    git rev-parse HEAD
    docker version
    docker context show

Không xóa hoặc reset thay đổi hiện có. Ghi riêng branch, HEAD, implementation hash, backend hash và các file chưa commit.

Chạy harness tự động bằng Playwright Test:

    corepack pnpm test:e2e:demo1 --runtime=preview --grep='REAL demo1'

Lệnh trên gọi `@playwright/test` trong harness và hiện lọc **một scenario tích hợp lớn** có tên `REAL demo1`; nó không tự tách thành năm test W01-W05. Vì vậy không được lấy exit status chung để điền Passed/Failed cho từng Wxx. Muốn ghi trạng thái từng ca, phải có assertion/step và artifact được gắn rõ với Wxx, hoặc chạy các test/grep riêng cho từng ca.

Nếu sử dụng harness demo1, **xác minh bằng source/README thực tế** xem nó có tạo stack cô lập Gateway/PostgreSQL/RabbitMQ/MinIO/Mailpit và seed fixture đúng yêu cầu không; không mặc định điều này chỉ vì tên lệnh. Không seed vào database dùng chung hoặc sử dụng demo data không kiểm soát. Cấu hình video/screenshot/trace cần **kiểm tra tại commit đang chạy**; ghi chép trước đây nói một bản config từng để `off`, nhưng các file tài liệu không xác minh trạng thái repo hiện tại. Khi chạy chính thức cần bật video, trace và ảnh checkpoint, rồi xác minh artifact được xuất thực sự.

Mỗi run phải lưu run ID, ngày/giờ, tester, URL, viewport, Web/backend hash, fixture, lệnh chạy, exit status và artifact paths. Không lưu password, token, cookie hoặc secret.

## 7. Thực thi từng ca

### W01 - Lời mời Web và chấp nhận Android

**Trang chỉ sửa/ghi W01.** Trang dùng Playwright Test chạy Owner A trên Web: ghi N, tạo LINK, reload xác minh `PENDING` và B chưa có membership. Tiếp đó **chính Trang** mở Wolfari Android emulator/thiết bị, dùng tài khoản test B xem preview (chụp ảnh và xác minh chưa tạo membership), **chấp nhận một lần**, quay video/screenshot Android. Sau đó Trang quay lại Web bằng Playwright, reload và đối soát `ACCEPTED`, N+1, `role=MEMBER`, `left_at=null`, đúng một Membership; `accepted_member_id` phải khớp Membership ID của B.

Trong kết quả W01, ghi `Web tester: Nguyễn Thị Trang` và `Android action executor (W01): Nguyễn Thị Trang, manual`, cùng Trip ID, Invitation ID, User ID, timestamp. **AND01 vẫn thuộc Quyên; không ghi Passed/Failed hoặc tên người chạy vào hàng AND01**. Web và Android phải cùng Gateway/backend và fixture; nếu chưa chạy thì `Pending/Not Run`, nếu đã thử nhưng thiếu Android hoặc kết nối chung thì `Blocked`. Video Playwright không thay video Android.

### W02 - Xung đột version Plan

Mở hai browser context đọc cùng version V; A lưu trước và Plan tăng version **đúng một lần**; B gửi version V cũ và bị từ chối theo contract, không ghi đè Backend; dữ liệu A còn nguyên, không trùng/mất Activity. **Chụp draft B trước khi lưu và ghi nhận UI có giữ/xóa draft sau reload**, nhưng không tự mặc định bắt buộc phải giữ bản nháp nếu Expected Results của Excel chưa quy định. Chỉ kết luận khi toàn bộ E1–E5 có evidence.

### W03 - Tạo quỹ và nghĩa vụ

Dùng fixture quỹ mới. Owner và Holder là hai người khác nhau. Owner bật quỹ, Holder xác nhận đích nhận, Owner tạo hai nghĩa vụ 200.000/300.000. Đối chiếu đúng người/số tiền, cả hai PENDING, balance 0 và không có ledger.

### W04 - Chuỗi báo chuyển

Thực hiện báo chuyển, Holder từ chối có lý do, reload kiểm tra lý do, báo lại và Holder xác nhận. Đối chiếu từng trạng thái, balance 200.000 và đúng một IN.

### W05 - Recovery/idempotency

Dùng fixture Finance mới, C=200.000 ở `TRANSFER_REPORTED`, D=300.000 ở `PENDING`, ledger=0. Chặn response **một lần** sau khi `route.fetch()` xác nhận Gateway/Backend đã xử lý thành công theo contract (ghi HTTP status thực tế, dự kiến 200). Kiểm tra giao diện **không kết luận sai khi mất phản hồi** và có đường đối soát; C `CONFIRMED`, balance 200.000, một IN. Sau đó D báo chuyển/B xác nhận, tổng balance 500.000 và **hai IN**. **Bước cuối theo Excel:** gửi lại recovery/replay hợp lệ và đối chiếu ledger ID/số dư **không thay đổi**; fault injection có chủ đích không tự là bug. Không bắt buộc nguyên văn hai thông báo nếu contract/UI chưa chốt.

### Quy ước status

- Passed: toàn bộ expected result của ca đạt và có evidence.
- Failed: ca thực thi đủ phạm vi nhưng actual sai expected.
- Blocked: không thể hoàn tất vì dependency/entry criterion.
- Not Run: chưa thực thi đến phạm vi nghiệp vụ của ca.

Suite tự động fail ở một assertion không tự động biến mọi ca trong suite thành Failed. Tách lỗi test oracle/UI khỏi kết quả nghiệp vụ và chỉ gán status cho Wxx khi assertion/evidence của chính Wxx đã chạy.

### 7.1. Mốc bắt buộc chụp ảnh và video trong mỗi round

| Ca Web | Video | Ảnh cần chụp (sau bước có kết quả, trước bước làm đổi trạng thái) |
|---|---|---|
| W01 | Playwright Web Owner A + quay Android hỗ trợ W01 riêng | Trước tạo link; `PENDING`; Android preview; Android accepted; Web `ACCEPTED`; `accepted_member_id`/membership backend |
| W02 | Web phiên Owner A và Member B (hai context) | Cả hai ở version V; A lưu version mới; nháp B trước save; phản hồi stale version; sau reload/backend |
| W03 | Web Owner A + Fund Holder B | Quỹ chưa bật; Owner cấu hình; Holder xác nhận; hai nghĩa vụ PENDING; balance=0/ledger=0 |
| W04 | Web Member C + Holder B | PENDING đầu; chuyển lần 1; Holder từ chối; lý do sau reload; báo lại balance=0; CONFIRMED và IN=200.000 |
| W05 | Web Holder B + Member D | C REPORTED/D PENDING ban đầu; UI sau mất response; recovery C=CONFIRMED; D report; ledger/balance cuối; replay không ghi trùng; trace fault |

- Video Playwright ghi **nội dung trang Web**. Với browser context tự tạo, chủ động cấu hình `recordVideo` và đóng context để flush file; video Android cần công cụ quay Android riêng.
- `screenshot: 'on'` trong config **không thay thế** `page.screenshot()` ở từng checkpoint; dùng filenames có thứ tự và lưu đúng `Wxx/Rn/screenshots/`.
- Nếu round fail trước khi hoàn thành, chụp trạng thái lỗi, lưu trace/HTTP log và ghi rõ những expected chưa thực hiện; **không dựng lại ảnh hoặc ghép video** để tạo cảm giác Passed.
- Trước khi chia sẻ, loại bỏ/che token, cookie, password, LINK lời mời còn hạn và dữ liệu tài chính riêng tư.

## 8. Ghi Excel và evidence

Trong workbook:

- Giữ Loi_Moi_Trip!A12:O12 là W01.
- Dùng Lich_Trinh!A12:O12 cho W02; giữ nguyên dòng của Quyên.
- Giữ W03-W05 ở Quy_Nhom!A22:O24; không sửa ca API/Android của người khác.
- Tạo/duy trì Web_Run_Log với các cột:

  Run ID | TC ID | SRS/AT | Objective | Technique | Data ID | Preconditions | Build/Environment | Date/Time | Tester | Actual Result | Status | Evidence | Defect ID | Retest | Notes

Evidence theo run ID tối thiểu gồm results JSON, snapshot, diagnostics, error context khi lỗi, screenshot/checkpoint phù hợp và log health check. Chỉ ghi Passed/Failed khi evidence chứng minh actual result của ca.

## 9. Ghi Word report

Cập nhật phần Trang:

1. Revision history bằng ngày thực tế.
2. Scope/limitation: 5 ca Trang phụ trách; Web dùng Playwright Test trên Chromium và backend/fixture cô lập. W01 là integration cross-client, trong đó Android accept là dependency cần evidence; W02-W05 kiểm tra các luồng Web.
3. Strategy: System/Web E2E tự động; W01 cross-client integration (Playwright tự động phần Web; **Trang tự thao tác Android hỗ trợ W01** với B trên cùng fixture, rồi Trang reload Web và đối soát; **không sửa AND01** của Quyên); W02 concurrency/version conflict, W04 state-transition, W05 recovery/idempotency. API/backend read-only là bằng chứng đối soát.
4. Environment: version/commit/hash, browser/viewport và run ID.
5. Entry/exit criteria.
6. Traceability W01-W05 khớp SRS/AT và Web_Run_Log.
7. Results/statistics chỉ tổng hợp 5 ca Trang phụ trách: W01 là tích hợp Web–Android; W02–W05 là các ca Web.
8. Defect/retest/limitation.
9. Hình minh họa phải ghi đúng nguồn/run; không dùng hình lịch sử làm evidence run mới.

Không sửa mục review tĩnh hoặc gán Trang là reviewer nếu chưa có biên bản/nguồn gốc. Không biến lỗi môi trường thành lỗi Wolfari khi chưa chứng minh nguyên nhân.

## 10. Tính số liệu và retest

Với tổng 5 ca:

- Total cases assigned to Trang = 5 (W01 cross-client Web–Android; W02–W05 Web).
- Execution rate = (Passed + Failed) / 5.
- Pass rate = Passed / (Passed + Failed).
- Nếu Passed + Failed = 0: ghi Chưa có dữ liệu.
- Không tính Blocked/Not Run là Passed.
- Không tính EP/BVA coverage nếu không có thiết kế riêng.
- **5 ca W01–W05 của Trang đã nằm trong tổng 32 ca nhóm**, không cộng thêm thành 37. Ba round không tạo thêm mã test case.

Khi có defect:

1. Ghi defect ID, steps, expected, actual, evidence, severity, priority.
2. Phân loại: lỗi sản phẩm, lỗi oracle, lỗi môi trường hay lỗi data.
3. Sau khi sửa, chạy lại từ fixture sạch với run ID mới.
4. Giữ cả kết quả lần đầu và retest.
5. Chỉ đóng defect khi retest đạt.

## 11. Kiểm tra trước khi nộp

- [ ] Đúng 5 ID W01-W05 và truy vết SRS/AT.
- [ ] Không còn W01 trùng trong Lich_Trinh.
- [ ] W03-W05 ở đúng vùng Quy_Nhom.
- [ ] Status phản ánh đúng evidence.
- [ ] Có tester, ngày/giờ, actual result, build/environment và evidence.
- [ ] Excel summary khớp Web_Run_Log.
- [ ] Word không dùng commit cũ hoặc kết quả lịch sử làm kết quả mới.
- [ ] W01 có Web video/screenshot trước accept, **video/ảnh Android do Trang thực hiện trong W01** cùng fixture, Web/backend sau accept, và manifest ghi executor thật.
- [ ] **Không sửa hàng AND01 của Quyên**, không ghi Quyên là người thao tác Android nếu Trang trực tiếp làm.
- [ ] W03-W05 không ghi Pass/Failed khi chưa chạy Finance.
- [ ] SRS v1.2 được ghi là bản dự thảo chờ phê duyệt.
- [ ] Đã render/kiểm tra layout; nếu thiếu công cụ render thì ghi rõ giới hạn.

## 12. Tình trạng hiện tại và việc tiếp theo

**Thông tin tham chiếu từ nhật ký lịch sử** (chưa đối chiếu lại được với repo/trace hiện tại): một lượt chạy có Run ID `20261107030209-fb8d5b9c` từng được ghi là dừng ở heading `Lịch trình chung`/`Lịch trình`, file `tests/e2e-demo1/demo1.spec.mjs:348`. Đây là **một ghi chép lịch sử**, **không xác nhận là run mới nhất, bug thật hay trạng thái hiện tại**; kiểm tra lại log và source trước khi sử dụng trong report.

Theo `Test Report.xlsx` tải lên, **Round 1 của W01–W05 đang là `Pending`, Round 2–3 chưa có kết quả**. Không tự chuyển status dựa trên ghi chép run khác. Việc tiếp theo: xác minh môi trường, tách assertion cho W01–W05, khởi tạo fixture riêng, bật video/ảnh/trace, chạy và chỉ điền kết quả khi có evidence tương ứng.

## 13. File cần dùng

- SRS: D:\Study\HK7\kiemthu\Wolfari_SRS_v1.2.docx
- Test plan: D:\Study\HK7\kiemthu\Software Test Documentation.docx
- Workbook hiện tại: D:\Study\HK7\kiemthu\Test Report.xlsx
- Thiết kế Round 1 trước đây: D:\Study\HK7\kiemthu\outputs\round1-design-20261108\Test Report - Web Only Design.xlsx (W01 trong bản này là Web-only; không dùng thay cho thiết kế W01 tích hợp đã cập nhật tại tài liệu này)
- Hồ sơ Web lịch sử: D:\Study\HK7\kiemthu\outputs\REPORT-WEB-20261107\
- Word cập nhật: D:\Study\HK7\kiemthu\outputs\REPORT-WEB-20261107\Software Test Documentation - Trang Web.docx
- Evidence: D:\Study\HK7\kiemthu\evidence\REPORT-WEB-20261107030209-fb8d5b9c.txt
- Web scenario: D:\Study\HK7\pbl6\Wolfari-web\tests\e2e-demo1\demo1.spec.mjs
- Playwright config: D:\Study\HK7\pbl6\Wolfari-web\playwright.demo1.config.ts
- Harness: D:\Study\HK7\pbl6\Wolfari-web\scripts\demo1-e2e.mjs



## 14. Cách trình bày khi có 3 round kiểm thử

Nếu một test case được chạy nhiều lần, không tạo ba test case mới. Giữ một mã gốc (ví dụ W01 hoặc W02), sau đó thêm lịch sử thực thi theo từng round.

### 14.1 Phần cố định của test case

Các nội dung sau chỉ viết một lần:

- Test case ID và SRS/AC liên quan.
- Mục tiêu và phạm vi kiểm thử.
- Preconditions.
- Test data cần dùng.
- Các bước thực hiện.
- Expected result.
- Tiêu chí Passed/Failed.

### 14.2 Phần thay đổi theo từng round

Mỗi round phải có một khối ghi riêng:

- ROUND n — TDxx — tên fixture.
- Phương pháp: Playwright Test (`@playwright/test`) trên Chromium cho Web. **Riêng W01, Trang trực tiếp dùng ứng dụng Android với tài khoản test B để xem trước/chấp nhận một lần**, lưu video/ảnh Android riêng trong evidence W01 và ghi đúng Android executor. **Không cập nhật hoặc lấy kết quả thay AND01 của Quyên.** Web/Android dùng cùng backend/fixture; API/DB chỉ đọc dùng để đối soát.
- Người kiểm thử, ngày/giờ và môi trường.
- Trip ID, User ID, Invitation/Plan/Fund ID nếu cần.
- Actual result theo từng expected result.
- Status của round: Passed, Failed, Blocked hoặc Not Run.
- Evidence: **video toàn bộ quá trình Web**, video Android bổ sung cho W01, **screenshots từng checkpoint**, JSON/JUnit/trace, API/backend read-only log, `manifest.md` và đường dẫn lưu trữ thực tế.
- Defect ID và retest nếu có.

Không ghi Passed cho round nếu thiếu bằng chứng tương ứng. Một round Failed không được xóa; phải giữ lại và ghi round retest sau khi sửa.

### 14.3 Cách tổ chức 3 round nên dùng

| Round | Mục đích | Cách triển khai |
|---|---|---|
| Round 1 | Baseline (chạy **đủ toàn bộ steps + E1–E5**) | Fixture mới; riêng W01 có bước Android do Trang thao tác để tạo sự kiện acceptance. Video Web/Android, ảnh checkpoint và backend evidence. |
| Round 2 **nếu R1 Failed** | Retest sau khi sửa | Build có fix thật; fixture sạch, chạy lại **đầy đủ ca gốc + defect cũ**, ghi commit sửa và video retest. |
| Round 2 **nếu R1 Passed** | Kiểm thử độc lập với biến thể mới | Dùng fixture khác, chạy **đủ ca gốc**; bổ sung kiểm tra theo thiết kế từng Wxx (ví dụ đăng nhập lại/điều hướng). |
| Round 3 | Regression / biến thể mới | Dùng fixture mới, tiếp tục **đủ ca gốc**, bổ sung phép kiểm tra độ bền dữ liệu; ghi status thực tế, không mặc định Passed. |

**Hai nhánh A/B chỉ là phương án thiết kế, không phải kết quả định trước.** Nếu Round 2/3 phát hiện lỗi thì vẫn ghi Failed và tạo defect. Mỗi round phải đánh giá **toàn bộ Expected Results**, không chia E1–E5 cho các round. Có thể giữ Chromium ở cả 3 round; khác biệt nằm ở fixture, phiên, mốc reload/re-login hoặc regression. Không dùng lại dữ liệu đã ở trạng thái cuối khi pre-condition yêu cầu PENDING/chưa có membership.

### 14.4 Cách ghi trong Excel

Giữ các sheet test case chỉ có một dòng cho mỗi ID W01–W05. Ghi kết quả chi tiết vào Web_Run_Log, mỗi round là một dòng riêng:

Run ID | TC ID | Round | SRS/AT | Objective | Technique | Data ID | Preconditions | Build/Environment | Date/Time | Tester | Actual Result | Status | Evidence | Defect ID | Retest | Notes

**Ví dụ giả định (không phải kết quả đã xảy ra) với W02:**

- W02 | ROUND 1 | TD-W02-R1 | Failed: phiên B nhận 409 nhưng giao diện chưa giữ draft; gán defect và lưu ảnh lỗi.
- W02 | ROUND 2 | TD-W02-R2 | Passed: phiên A 200, phiên B 409 VERSION_CONFLICT, draft B giữ nguyên, dữ liệu A không bị ghi đè.
- W02 | ROUND 3 | TD-W02-R3 | Passed: chạy lại trên Trip mới, hai browser context độc lập, kết quả giống Round 2; dùng làm kết quả chốt.

Ở dòng test case chính, cột Status là kết luận cuối của case sau round mới nhất đủ điều kiện. Không lấy trung bình trạng thái các round. Nếu Round 1 Failed và Round 2/3 Passed sau khi sửa, kết luận cuối là Passed nhưng phải giữ lịch sử Failed và Defect/Retest.

### 14.5 Cách viết trong Word

Trong mục kết quả, trình bày theo thứ tự:

1. Bảng truy vết và thiết kế test case.
2. Bảng tổng hợp round: TC ID | Round 1 | Round 2 | Round 3 | Final status.
3. Chi tiết từng round gồm phương pháp, fixture, actual, evidence và defect/retest.
4. Thống kê chỉ tính Final status của năm ca, không cộng ba round thành 15 ca.

**Ví dụ giả định, không phải kết quả đã chạy:** W02 có 3 round; Round 1 Failed do DEF-WEB-02, Round 2 Passed sau sửa, Round 3 Passed trong regression. Final status = Passed.

Với **W01**, mỗi round chỉ `Passed` khi Trang hoàn tất tạo lời mời bằng Playwright Web, **tự thao tác Android hỗ trợ W01 bằng B trên cùng fixture** và Web/backend xác nhận `ACCEPTED`, N+1, `accepted_member_id` khớp, đúng một membership. Thiếu Android acceptance/evidence hoặc khác backend thì không Passed. **Chỉ cập nhật W01; AND01 giữ nguyên, do Quyên quản lý.** Các round sau dùng Trip/Invitation mới.



## 15. File thiết kế đi kèm và nguyên tắc ưu tiên

- Đọc **`Wolfari_Web_3Round_TestDesign_Video_AnhChup_HoanChinh.md`** để biết đầy đủ Steps/Expected E1–E5, phương án A (R1 có lỗi) / B (R1 không lỗi), fixture, checkpoint và quy tắc video/ảnh cho từng Wxx/Rn.
- **Test Report.xlsx là bản ghi test case/kết quả**; bản Markdown là **thiết kế và hướng dẫn**. Khi có khác biệt về requirement/expected, phải đối chiếu SRS, ghi issue/nhờ nhóm xác nhận; không sửa âm thầm.
- Khi xuất báo cáo, lưu `Run ID | Wxx | Rn | Status | Actual E1–E5 | Evidence path | Bug ID | Web/BE commit | Executor` và chỉ tổng hợp từ lượt chạy có chứng cứ.
- **Phân công W01/AND01:** Trang được sửa W01; Quyên giữ AND01. Trang có thể thao tác Android để hoàn tất **W01** nhưng người thao tác phải ghi đúng là Trang trong W01, không chuyển kết quả Android đó thành kết quả AND01 của Quyên.
