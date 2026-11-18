# Hướng dẫn học và kiểm soát script W01–W05

Ngày tổng hợp: 18/11/2026.

Tài liệu tổng hợp từ mã đã đối chiếu trong phiên làm việc. Đây không phải biên bản xác nhận mọi testcase đã chạy thành công. Khi mã thay đổi, cần đối chiếu lại assertion và kết quả đúng phiên bản.

## 1. Nguyên tắc cần nhớ

- Người thiết kế quy định dữ liệu, thao tác và kết quả mong đợi.
- AI có thể hỗ trợ viết script nhưng không phải nguồn xác định hệ thống đúng/sai.
- Assertion kiểm tra kết quả thực tế với điều kiện mong đợi.
- Playwright ghi trạng thái thực thi vào `results.json`.
- JSON nghiệp vụ lưu dữ liệu thực tế để đối chiếu và viết Actual Result.
- Script báo cáo đọc hai nguồn trên, kiểm tra đúng lượt chạy và ánh xạ vào Excel.
- PASS chỉ chứng minh các điều kiện đã viết được thỏa mãn; không chứng minh toàn bộ sản phẩm không có lỗi.
- Test FAIL chưa đủ để kết luận defect sản phẩm: nguyên nhân có thể thuộc ứng dụng, script hoặc môi trường.

## 2. File nên học theo thứ tự

| File | Nội dung cần hiểu |
|---|---|
| [README-W01-W05-RUN.md](README-W01-W05-RUN.md) | Cách chạy và luồng tổng thể |
| [package.json](package.json) | Tên lệnh và script được gọi |
| [scripts/run-tests.mjs](scripts/run-tests.mjs) | Chọn ca/round, tạo Run ID, gọi runner và báo cáo |
| [scripts/select-cases.mjs](scripts/select-cases.mjs) | Kiểm tra mã ca và tạo bộ lọc |
| [playwright.config.mjs](playwright.config.mjs) | Trình duyệt, timeout, retry, reporter và output |
| `tests/w01.spec.mjs` đến `tests/w05.spec.mjs` | Dữ liệu, thao tác, assertion và checkpoint |
| [scripts/demo1-e2e.mjs](scripts/demo1-e2e.mjs) | Dựng môi trường cô lập, chạy ứng dụng và thu dọn |
| [config/paths.mjs](config/paths.mjs) | Đường dẫn ứng dụng Web/Backend bên ngoài kiemthu |
| [tests/evidence-fixture.mjs](tests/evidence-fixture.mjs) | Tổng hợp và gắn JSON nghiệp vụ vào kết quả test |
| [scripts/report-model.mjs](scripts/report-model.mjs) | Kiểm tra nguồn dữ liệu, ánh xạ trạng thái, tạo Actual |
| [scripts/report-run.mjs](scripts/report-run.mjs) | Điều phối xuất báo cáo |
| [scripts/write-report-xlsx.py](scripts/write-report-xlsx.py) | Ghi Excel và đọc lại xác minh |

Đọc theo cặp: **script test → results.json của lượt chạy → JSON nghiệp vụ → ảnh/video → Excel**. Không lấy script mới để giải thích chi tiết một lượt chạy cũ nếu chưa đối chiếu phiên bản.

## 3. Tham số chạy

| Tham số | Ý nghĩa | Điều cần kiểm soát |
|---|---|---|
| `--cases=W02,W05` | Chọn ca | Không chọn nhầm; mã sai phải báo lỗi |
| `--runtime=dev` hoặc `preview` | Web dev hoặc bản build preview | Đúng môi trường và metadata |
| `--round=1`, `2`, `3`, `all` | Chọn round | Round không phải retry |
| `--retries=0..3` | Số lần thử lại | Giữ lịch sử thất bại |
| `--list` | Chỉ liệt kê | Không được coi là thực thi |
| Run ID | Mã nhận diện lượt chạy | Không ghép bằng chứng khác lượt |

```powershell
cd D:\Study\HK7\kiemthu
npm test -- --cases=W02 --runtime=dev --round=1
npm test -- --cases=W03,W05 --round=all
npm test -- --cases=W02,W05 --list
npm run test:all
```

Runner hiện tạo Run ID riêng cho từng round khi dùng `--round=all`. Trong một round, các ca được chọn dùng chung lượt chạy. W01 cần Android/ADB và Metro; W02–W05 không cần điện thoại.

### Cấu hình Playwright cần hiểu

- `workers: 1`, `fullyParallel: false`: chạy tuần tự.
- `retries`: lấy từ `WOLFARI_RETRIES`.
- `timeout`: giới hạn toàn test; một số test có `test.setTimeout()` ghi đè.
- `expect.timeout`: thời gian chờ của các assertion có cơ chế chờ.
- `actionTimeout`, `navigationTimeout`: giới hạn thao tác và điều hướng.
- `baseURL`: địa chỉ Web của lượt chạy.
- JSON reporter: ghi `results.json`; list reporter: hiển thị tiến trình trong terminal.
- `outputDir`: thư mục kết quả theo Run ID/runtime.
- Context tạo riêng trong test cần được kiểm tra cấu hình riêng; không mặc nhiên cho rằng mọi tùy chọn fixture đều được kế thừa.

## 4. Các lệnh chung

| Lệnh | Công dụng | Cần kiểm soát |
|---|---|---|
| `browser.newContext()` | Phiên độc lập | A/B không chung session |
| `page.goto(...)` | Mở trang | Đúng app và Trip |
| `getByRole(...)`, `getByLabel(...)` | Tìm UI | Đúng nút/trường, tránh chọn nhầm |
| `.fill(value)` | Nhập dữ liệu | Đúng dữ liệu thiết kế |
| `.click()` | Thao tác | Đúng vai trò và đối tượng |
| `page.waitForResponse(...)` | Chờ API | Lọc đúng method và endpoint |
| `response.status()` | Đọc HTTP status | Chưa phải phép kiểm tra |
| `await response.json()` | Đọc body | Phân biệt data với error |
| `page.reload()` | Tải lại | Phân biệt dữ liệu đã lưu với trạng thái cục bộ |
| `test.step(...)` | Nhóm và đặt tên bước | Tự nó không xác nhận đúng/sai |
| `await` | Chờ hoàn tất | Tránh kiểm tra quá sớm |

Ví dụ đăng ký chờ response trước khi click:

```javascript
const pendingResponse = page.waitForResponse(
  r => r.request().method() === 'PATCH'
    && r.url().includes('/activities/')
);
await saveButton.click();
const response = await pendingResponse;
```

Các đoạn code minh họa trong tài liệu có thể rút gọn tên biến; xem spec để lấy mã đầy đủ.

## 5. Assertion và phép so sánh

| Assertion | Ý nghĩa |
|---|---|
| `expect(actual).toBe(expected)` | So sánh giá trị đơn |
| `.not.toBe(value)` | Xác nhận không bằng |
| `.toEqual(objectOrArray)` | So sánh nội dung/cấu trúc |
| `.toMatchObject({...})` | So sánh một số thuộc tính |
| `.toHaveLength(n)` | Số phần tử array |
| `await expect(locator).toHaveCount(n)` | Số phần tử UI |
| `.toBeVisible()` | UI hiển thị |
| `.toHaveValue(text)` | Giá trị ô nhập |
| `.toContainText(text)` | UI chứa nội dung |
| `.toHaveURL(...)` | Trang đích |
| `.toBeNull()` | Giá trị là null |

```javascript
expect(response.status()).toBe(409);
expect(body.error.code).toBe('VERSION_CONFLICT');
```

HTTP 409 là phản hồi ứng dụng, không phải test FAIL. Nếu mong đợi 409 và nhận đúng 409 thì assertion đạt.

- `'500000'` và `500000` khác kiểu; `toBe()` phân biệt chúng.
- `toEqual()` trên array có xét thứ tự. Sắp xếp trước nếu thứ tự không có ý nghĩa.
- Đúng số lượng ledger chưa đủ: cần kiểm tra ID, direction, amount và contribution liên quan.
- Assertion UI có thể chờ điều kiện đạt; so sánh `response.status()` là so sánh giá trị đã nhận.
- Thao tác “bấm nút” không thay thế assertion “trạng thái/số dư sau khi bấm đúng”.

## 6. W01 — Web mời, Android chấp nhận, kiểm tra persistence

Nguồn: [tests/w01.spec.mjs](tests/w01.spec.mjs), [scripts/w01-android.mjs](scripts/w01-android.mjs), [README-W01-ANDROID.md](README-W01-ANDROID.md).

### Tham số cần kiểm soát

- Hai tài khoản Owner/Member khác nhau.
- `tripId`, invitation token, `memberId`.
- `WOLFARI_ANDROID_SERIAL`: đúng thiết bị.
- `WOLFARI_ANDROID_BASE_URL`: đúng app/Metro.
- `WOLFARI_ANDROID_PACKAGE`: đúng package.
- Web và Android cùng backend của lượt chạy.

### Kiểm tra chính

```javascript
expect(await members(owner, tripId)).toHaveLength(1);
// Sau xem trước Android: vẫn chỉ có Owner.
expect(joined).toHaveLength(2);
expect(membership).toHaveLength(1);
expect(membership[0].role).toBe('MEMBER');
// Sau mở lại Android:
expect(await members(owner, tripId)).toEqual(joined);
```

| Lệnh Android | Ý nghĩa |
|---|---|
| `am start` | Mở route/deep link |
| `uiautomator dump` | Đọc cấu trúc UI |
| `input tap`, `input text` | Bấm và nhập |
| `am force-stop` | Đóng app để kiểm tra mở lại |
| `adb reverse` | Nối cổng thiết bị tới backend trên máy |

Đầu ra nghiệp vụ: `w01-execution.json`.

**Giới hạn:** tên biến `pendingObserved` không tự chứng minh đã assertion trực tiếp invitation `status === PENDING`. Bản được đối chiếu chủ yếu kiểm tra màn hình xem trước và số member chưa tăng. Đối soát bằng membership API không phải truy vấn DB trực tiếp. Không khẳng định đã chạy Android thành công chỉ từ syntax/test listing.

## 7. W02 — Xung đột version

Nguồn: [tests/w02.spec.mjs](tests/w02.spec.mjs).

### Tham số cần kiểm soát

- Hai phiên A/B cùng Trip/Plan; hai Activity khác nhau.
- Version ban đầu, nội dung A lưu, bản nháp B.
- R1/R2 có hai Activity; R3 thêm Activity kiểm soát.
- B không reload trước khi gửi version cũ.

```javascript
expect(initialOwner.data.plan_version)
  .toBe(initialEditor.data.plan_version);
expect(ownerResponse.status()).toBe(200);
expect(memberResponse.status()).toBe(409);
expect(memberBody.error?.code).toBe('VERSION_CONFLICT');
expect(savedActivity.description).toBe(ownerDescription);
expect(staleActivity.description).not.toBe(draftDescription);
```

Ngoài ra kiểm tra UI báo xung đột, ô nhập B giữ nháp, version sau reload nhất quán và Activity kiểm soát không đổi ở R3.

**Sai lầm cần tránh:** B đọc version mới trước khi lưu; chọn nhầm Activity; chỉ kiểm tra thông báo lỗi mà không kiểm tra dữ liệu đã lưu.

Đầu ra: `W02-conflict.json`. Các trường phục vụ báo cáo gồm `planVersionBefore`, `planVersionAfter`, `statusA`, `statusB`, `errorB`, `backendActivityCount`, `retainedDraftBInEditor`, `persistedDraftBInBackend`.

## 8. W03 — Khởi tạo quỹ và nghĩa vụ đóng góp

Nguồn: [tests/w03.spec.mjs](tests/w03.spec.mjs).

### Tham số cần kiểm soát

- Owner, Holder, Member C/D.
- Budget `900000`; nghĩa vụ `200000` và `300000`.
- Đích nhận TEST đã xác nhận.
- Trip/Fund mới, không dùng trạng thái còn lại của ca khác.

```javascript
expect(final.status).toBe('OPEN');
expect(final.budget).toBe('900000');
expect(final.balance).toBe('0');
expect(final.ledger).toHaveLength(0);
expect(final.contributions.map(x => x.amount).sort())
  .toEqual(['200000', '300000']);
expect(final.contributions.map(x => x.status))
  .toEqual(['PENDING', 'PENDING']);
expect(final.destinations[0].confirmed).toBe(true);
```

Budget là mục tiêu thu, không phải tiền đã nhận. Tạo nghĩa vụ không được làm tăng balance.

Đầu ra: `W03-initial.json`, `W03-R<round>-final.json`.

## 9. W04 — Báo chuyển, từ chối, báo lại, xác nhận

Nguồn: [tests/w04.spec.mjs](tests/w04.spec.mjs).

### Tham số cần kiểm soát

- C đóng `200000`, D đóng `300000`.
- C báo chuyển; Holder từ chối/xác nhận.
- Lý do: `Chưa nhận TEST lần đầu`.
- Cùng Contribution ID xuyên suốt chuỗi.

Chuỗi mục tiêu:

```text
PENDING → TRANSFER_REPORTED → PENDING → TRANSFER_REPORTED → CONFIRMED
          báo chuyển          từ chối    báo lại             xác nhận
```

Các điều kiện cần hiểu: trước xác nhận chưa ghi thu; từ chối quay về PENDING và giữ lý do; xác nhận C tạo một IN 200000; D không bị tác động ngoài ý muốn.

```javascript
expect(p.balance).toBe('200000');
expect(p.ledger).toHaveLength(1);
expect(p.ledger[0]).toMatchObject({ direction: 'IN', amount: '200000' });
```

Script đã có kiểm tra trạng thái trung gian, lý do sau reload và kết quả cuối. Khi trình bày độ bao phủ, chỉ đúng assertion cho từng điều kiện; không mặc nhiên coi mọi bất biến nghiệp vụ ở mọi checkpoint đều đã được kiểm tra.

Đầu ra gồm `W04-rejected.json`, `W04-reported-again.json`, `W04-confirmed-one.json`.

W04 đi qua ba trạng thái và ba loại chuyển trạng thái; không bao phủ WAIVED, CANCELLED, REVERSED.

## 10. W05 — Mất phản hồi và replay

Nguồn: [tests/w05.spec.mjs](tests/w05.spec.mjs).

### Tham số cần kiểm soát

- Request xác nhận C: method, endpoint, body, `idempotency-key`.
- Cùng actor Holder khi replay.
- Contribution/Ledger ID trước và sau.
- Chèn lỗi đúng một lần, đúng thời điểm.

```javascript
const response = await route.fetch();
expect(response.status()).toBe(200);
await route.abort('connectionreset');
```

Backend xử lý thành công rồi mới làm mất phản hồi tới trình duyệt. Không phải chặn request trước khi backend nhận được.

### Các checkpoint

1. Ban đầu: OPEN, balance 0, ledger rỗng; C/D PENDING.
2. C báo chuyển: TRANSFER_REPORTED, chưa ghi thu.
3. Sau recovery C: CONFIRMED, balance 200000, một IN; D vẫn PENDING.
4. Sau xác nhận D: balance 500000, hai khoản CONFIRMED, hai IN.
5. Replay request C: HTTP 200, body/key gốc, kết quả và Ledger ID không đổi.

```javascript
expect(replay.status).toBe(200);
expect(proofAfter.balance).toBe('500000');
expect(proofAfter.ledger.map(x => x.id).sort()).toEqual(finalIds);
```

Đổi `idempotency-key` thì không còn là phép thử replay đúng request gốc. Đúng hai ledger chưa đủ nếu ID đã bị thay hoặc gắn sai contribution.

Đầu ra gồm `W05-R<round>-fault.json`, `confirmed-two.json`, `replay-no-duplicate.json`, `replay-result.json` với tiền tố W05/round tương ứng.

## 11. Ghi JSON và bằng chứng

```javascript
await writeFile(
  test.info().outputPath('W02-conflict.json'),
  JSON.stringify(value, null, 2)
);
```

- `outputPath()`: thư mục đúng test/lần thử.
- `JSON.stringify()`: chuyển object sang JSON.
- `writeFile()`: lưu file.
- Có file không đồng nghĩa PASS: checkpoint có thể được ghi trước assertion.

`tests/evidence-fixture.mjs` thu JSON ở thư mục lần thử thành `business-evidence.json`, kèm:

```text
runId + caseId + round + retry + testId + files + issues
```

Sau đó gắn attachment:

```javascript
await info.attach('business-evidence', {
  contentType: 'application/json',
  path
});
```

`results.json` dẫn tới bằng chứng đúng attempt. Không tự tìm file cùng tên trong các lượt cũ.

## 12. Luồng báo cáo hiện tại

```text
run-tests.mjs
  → demo1-e2e.mjs → Playwright/spec/assertion
  → results.json + business-evidence.json + JSON checkpoint
  → report-run.mjs
      → load-results.mjs
      → report-model.mjs
      → changes.json
      → write-report-xlsx.py
  → Excel mới + verification.json
```

Runner vẫn gọi báo cáo khi harness/test lỗi; mã thoát lỗi không bị che mất. Mã hiện tại đã có pipeline này; không dùng nhận định cũ rằng chưa có script tự cập nhật báo cáo để mô tả phiên bản mới.

### Đọc và kiểm tra nguồn

- `load-results.mjs`: đọc `results.json`, nạp attachment; từ chối bằng chứng nằm ngoài lượt chạy.
- `report-model.mjs`: kiểm tra Run ID, case, round, runtime, retry, testId; kiểm tra Trip ID giữa các JSON.
- Trạng thái lấy từ Playwright; Actual lấy từ JSON nghiệp vụ.
- Thiếu JSON hoặc dữ liệu mâu thuẫn được ghi thành vấn đề hồ sơ; không âm thầm đổi trạng thái thực thi.

| Trạng thái gốc | Nhãn Excel hiện tại |
|---|---|
| passed | Passed |
| failed | Failed |
| skipped | Not Run |
| timedOut | Failed, ghi rõ Timeout |
| interrupted | Failed, ghi rõ bị ngắt |
| Không có kết quả | Not Run, kèm lý do/thiếu kết quả |

Retry lấy kết quả attempt cuối, giữ lịch sử; đạt sau retry phải có ghi chú.

### Ánh xạ vào Excel

| Testcase | Sheet |
|---|---|
| W01 | Loi_Moi_Trip |
| W02 | Lich_Trinh |
| W03, W04, W05 | Quy_Nhom |

Bộ ghi tìm dòng theo Test Case ID ở cột A và yêu cầu duy nhất:

| Round | Trạng thái | Ngày | Nội dung kết quả |
|---|---|---|---|
| R1 | F | G | H |
| R2 | I | J | K |
| R3 | L | M | N |

`report-run.mjs` tạo `report-data.json`, `changes.json`, rồi xuất `outputs/<Run-ID>/Test Report-<Run-ID>.xlsx`. Nội dung Actual kèm lỗi, lịch sử attempt, thông tin hồ sơ và đường dẫn bằng chứng.

### Kiểm soát ghi file

- Không ghi đè workbook nguồn hoặc báo cáo cùng Run ID đã tồn tại.
- Kiểm tra đúng header round và đúng Test Case ID.
- Không ghi vào ô đang chứa công thức.
- Ghi ra file tạm chưa xác minh, mở lại để kiểm tra giá trị.
- Đối chiếu các ô/phần ngoài phạm vi, giữ style và các thành phần workbook không liên quan.
- Chỉ công bố file sau kiểm tra đọc lại.

**Giới hạn:** bộ ghi hiện dùng Python/OOXML thay cho Artifact Tool do lỗi engine trên Windows. Nó bảo toàn công thức và yêu cầu Excel tính lại khi mở, nhưng chưa xác minh tính toán bằng Excel thật hay render bố cục. `verification.json` ghi rõ giới hạn này. Cột tổng kết O không nằm trong ba ô cập nhật theo round; không nên nói toàn bộ nội dung tổng kết của mẫu được tự tái tạo.

## 13. Cách kiểm soát script do AI viết

1. Đối chiếu dữ liệu/thao tác với mục tiêu phát hiện lỗi, không chỉ với mô tả UI.
2. Chỉ được assertion nào kiểm tra từng kết quả mong đợi.
3. Kiểm tra đúng vai trò, endpoint, version, ID và thời điểm reload.
4. Kiểm chứng assertion có thể thất bại khi dữ liệu sai có chủ đích; không chỉ xem một lượt PASS.
5. Đối chiếu kết quả, JSON nghiệp vụ và bằng chứng cùng Run ID/attempt.
6. Kiểm tra đúng dòng/round trong Excel sau khi xuất.
7. Bước nào chưa kiểm chứng phải nói rõ, không khẳng định đã làm.

Câu trả lời ngắn khi trình bày:

> AI hỗ trợ viết mã. Em kiểm soát dữ liệu, luồng thao tác và assertion theo testcase; kiểm chứng khả năng phát hiện sai của assertion. Playwright ghi kết quả thực thi; script báo cáo chỉ ánh xạ trạng thái và dữ liệu thực tế vào Excel, có kiểm tra nguồn và đọc lại file xuất.

## 14. Checklist tự học mỗi testcase

- Dữ liệu nào tạo tình huống cần kiểm tra?
- Ai thao tác và trên đối tượng nào?
- Assertion nào phát hiện hành vi sai?
- Actual lấy từ UI hay API?
- JSON nào lưu dữ liệu và bằng chứng?
- Run ID/round/retry nào đang được giải thích?
- Script nào ghi đúng ô Excel?
- Giới hạn nào chưa được assertion hoặc chưa xác minh thực thi?

**Lưu ý khi đọc W03/W04:** file còn các nhánh mã kế thừa cho ca khác. Phải đọc điều kiện `if` và nhánh thực sự chạy, không tính toàn bộ assertion xuất hiện trong file thành độ bao phủ của ca đó.
