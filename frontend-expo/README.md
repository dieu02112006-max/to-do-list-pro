# Mạch Atlas

Ứng dụng Expo kết nối Laravel qua API. Dữ liệu công việc, lịch, nhóm và tài liệu được lưu trong MySQL của Laravel.

## Chuẩn bị

1. Mở MySQL và chọn database có các bảng của `task_manager_v2.sql`. SQL này có lệnh xóa bảng khi nhập lại, vì vậy chỉ nhập vào database mẫu mới nếu cần. Không nhập đè dữ liệu đang sử dụng.
2. Trong `backend-laravel/.env`, đặt `DB_DATABASE` đúng tên database đó. File SQL tạo database `task_manager_v2`. Kiểm tra host và port theo MySQL của bạn.
3. Chạy Laravel từ thư mục `backend-laravel`.

```powershell
php artisan config:clear
php artisan serve --host=0.0.0.0 --port=8000
```

4. Trong thư mục `frontend-expo`, sao chép `.env.example` thành `.env`. Với Web trên cùng máy, dùng `http://localhost:8000/api`. Với Android Emulator dùng `http://10.0.2.2:8000/api`. Với điện thoại thật dùng địa chỉ IPv4 của máy chạy Laravel, ví dụ `http://192.168.1.10:8000/api`.
5. Chạy Expo trong terminal khác.

```powershell
npm install
npx expo start --clear
```

Nhấn `w` để mở Web hoặc quét QR bằng Expo Go. Điện thoại cần kết nối được đến máy chạy Laravel.

## Chức năng

- Đăng ký, đăng nhập, đăng xuất và sửa tên hồ sơ.
- Xem và chỉnh sửa việc cá nhân, sự kiện, lịch, bước nhỏ, mốc nhắc và quy tắc lặp.
- Quản lý từng lần lặp trong form chỉnh sửa.
- Tạo và quản lý nhóm, thành viên, công việc, phân công, bình luận và tệp đính kèm.
- Tải tài liệu qua màn hình nhóm hoặc chi tiết công việc.

Nhắc việc cục bộ có trên Android và iOS. Bật nhắc việc trong trang Cá nhân và cấp quyền thông báo. Ứng dụng lên lịch tối đa 60 thông báo trong 30 ngày tới khi mở hoặc tải lại dữ liệu. Web không gửi thông báo cục bộ.

Tệp tài liệu trong SQL mẫu chỉ có thông tin đường dẫn. Muốn tải được các tệp đó cần có tệp thật trong storage của Laravel. Tệp mới được lưu khi tải lên từ ứng dụng.
