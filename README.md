# Kiem thu PBL6

Thu muc nay chua tai lieu mon hoc va ho so kiem thu phan Web cua du an Wolfari.

## Tep chinh

- `Wolfari_SRS_v1.2.docx`: baseline yeu cau nghiep vu.
- `Software Test Documentation.docx`: tai lieu ke hoach kiem thu va phan cong.
- `Test Report.xlsx`: workbook report hien tai.
- [Kết quả W05 — 3 round, video, ảnh checkpoint và đối soát](evidence/W05/README.md): kết quả chốt Passed; có lịch sử lần lỗi harness và lần chạy lại.
- `Wolfari_Web_3Round_TestDesign_Video_AnhChup.md`: thiet ke cac round va bang chung.
- `HUONG_DAN_LAM_BAI_KIEM_THU_PBL6_TRANG.md`: huong dan thuc hien phan Web.

## Bo chay doc lap W01-W05

Bo `config/`, `scripts/`, `tests/` va `playwright.config.mjs` la runner tach rieng
cho 5 testcase bao cao. Ung dung duoc kiem thu van nam o `Wolfari-web` va
`Wolfari-backend`; duong dan mac dinh duoc khai bao trong `config/paths.mjs`.

### Cai dat va chay

```powershell
cd D:\Study\HK7\kiemthu
npm install
npm run test:list                 # liet ke, khong khoi dong Docker
npm run test:w02                  # hoac test:w03, test:w04, test:w05
```

Mot lan chay tao `Run ID` tu dong. Log, JSON Playwright, screenshot/video va
manifest nam trong `test-results/demo1/<run-id>/<runtime>/`; stack tam va
manifest ky thuat nam trong `.local/demo1/<run-id>/`. Khong ghi de cac thu muc
evidence/outputs cu.

W01 da noi Web voi Android/ADB: xem [README-W01-ANDROID.md](README-W01-ANDROID.md).
Ban dung lai chua duoc xac minh end-to-end tren thiet bi; khong thay the ket qua cu.

### Quy tac cap nhat Excel

Ket qua PASS/FAIL chi lay tu `results.json` cua Run ID va doi chieu voi
screenshot/video/manifest cung Run ID. Viec dien `Test Report.xlsx` la buoc
bao cao rieng: chi cap nhat dung sheet/dong testcase, ghi Run ID va duong dan
bang chung, khong sua ket qua lich su va khong suy dien PASS tu testcase
SKIPPED/BLOCKED. Trinh tu de kiem soat: chay script -> kiem tra JSON/assertion
-> doi chieu bang chung -> moi chay script cap nhat workbook -> inspect lai
workbook.

## Thu muc

- `course-materials/`: bai giang va tai lieu hoc phan PDF.
- `evidence/`: manifest va bang chung theo tung run.
- `outputs/REPORT-WEB-20261107/`: report va render tu dot chay cu.
- `tools/scripts/inspection/`: script doc, inspect va so sanh workbook.
- `tools/scripts/archive/`: script cap nhat/ghi report tu cac dot cu; khong chay lai tren report hien tai neu chua xem noi dung.
- `work/inspection/`: ket qua inspect, log text va JSON phu tro.
- `work/previews/`: anh render/preview trung gian.
- `work/extracted-docx/`: cac ban DOCX da bung goi de kiem tra, khong phai tai lieu nop.

Markdown thiet ke dang duoc mo trong IDE duoc giu o thu muc goc de khong doi duong dan tab. Tep Excel dang mo cung duoc giu o vi tri goc.

Thu muc goc duoc giu cho cac tai lieu chinh va cac file dang mo. Cac file phu tro, file tam va ban render duoc tach rieng de de tim kiem va tranh nham voi ket qua nop.

## Luu y

Khong dung cac file trong `work/` lam ket qua chinh thuc. Ngay chay, Actual Result va status phai duoc doi chieu voi bang chung cua run tuong ung. Cac file trong `outputs/` va `evidence/` la lich su, khong tu dong thay the workbook/report chinh.
