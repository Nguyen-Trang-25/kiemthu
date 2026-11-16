# W01 Web → Android → Web

Đây là script dựng lại, chưa được xác minh end-to-end trên thiết bị. Không thay
thế kết quả/bằng chứng đã nộp. Lệnh cũ truyền `--link` đã bỏ: runner truyền link
trực tiếp trong bộ nhớ, không cần sao chép token giữa các terminal.

## Chuẩn bị

- Docker Desktop chạy; dependencies Web/Backend đã cài như các test W02–W05.
- Android bật USB debugging, cấp quyền cho máy, mở khóa màn hình.
- ADB trong PATH hoặc đặt `WOLFARI_ADB` đến adb.exe.
- Expo Go đúng phiên bản, dùng ứng dụng test đã đăng xuất. Script không xóa dữ liệu app.
- Mở Metro trong Wolfari-mobile (terminal riêng):

```powershell
$env:EXPO_PUBLIC_API_URL='http://127.0.0.1:3001/api/v1'
npm run start:go
```

Điện thoại cần truy cập được địa chỉ LAN của Metro. Đặt base URL đúng địa chỉ
Expo đang phục vụ (ví dụ bên dưới phải thay IP thực tế). Không dùng custom scheme
`wolfarimobile://` cho Expo Go; scheme đó chỉ dành cho app build có đăng ký scheme.

```powershell
cd D:\Study\HK7\kiemthu
$env:WOLFARI_ANDROID_SERIAL='<serial từ adb devices>'
$env:WOLFARI_ANDROID_BASE_URL='exp://192.168.1.10:8081/--/'
$env:WOLFARI_ANDROID_PACKAGE='host.exp.exponent'
npm run test:w01:android
```

Runner tạo backend cô lập, ADB reverse cổng 3001 trên thiết bị tới gateway của
lượt chạy. Nếu cổng đã có reverse, script dừng để tránh ghi đè; không tự xóa mapping
của người dùng. Sau test chỉ gỡ mapping do chính nó tạo.

## Kiểm tra tự động

Web tạo và xác minh tài khoản test, tạo Trip/link. ADB nhập email/password vào
form Android, mở lời mời, bấm Xem lời mời, kiểm tra đúng tên Trip và nút Chấp nhận
lời mời. Trước chấp nhận API phải có 1 member; sau chấp nhận phải có 2, trong đó
đúng 1 member mang tên tài khoản test, role MEMBER. Web reload phải thấy member.
Android đóng/mở app và mở lại Trip; API phải giữ nguyên membership ID và danh sách.

Kết quả trong `test-results/demo1/<Run-ID>/preview/`: `results.json`, thư mục
test chứa `w01-execution.json`, `android-commands.json` và ảnh sau chấp nhận/mở lại.
Log ADB không lưu tham số, token, mật khẩu hoặc XML thô. Không quay video màn hình
đăng nhập/lời mời vì chứa thông tin bí mật. Hiện chưa có video Android tự động.

Đối soát dùng membership API, chưa phải truy vấn DB trực tiếp như hồ sơ cũ.
Thiếu thiết bị/nhãn UI/môi trường hoặc assertion sai đều làm test lỗi, không PASS.
Nếu app đã đăng nhập tài khoản khác, đăng xuất thủ công trước khi chạy lại.

## Kiểm tra không cần thiết bị

```powershell
node --test scripts/w01-android.test.mjs
npm run test:list
```

Các lệnh này chỉ kiểm tra parser và khả năng nạp test, không chứng minh W01 PASS.
