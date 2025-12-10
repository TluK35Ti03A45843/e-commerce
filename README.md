# Di chuyển đến thư mục backend
cd backend

# Cài đặt các gói phụ thuộc
npm install

# Tạo tệp .env với thông tin đăng nhập cơ sở dữ liệu
.env
# Chỉnh sửa tệp .env và cập nhật DB_PASSWORD, JWT_SECRET.
# (Đảm bảo MySQL đã được khởi động)

# Khởi động server
npm run dev
# Server sẽ chạy trên cổng http://localhost:5000.
# Di chuyển đến thư mục frontend
cd frontend

# Cài đặt các gói phụ thuộc
npm install

# Tạo tệp .env
.env

# Khởi động server phát triển
npm start
# Ứng dụng sẽ chạy tại http://localhost:3000

## Khởi tạo Cơ Sở Dữ Liệu
# Backend sẽ tự động tạo các bảng khi bạn khởi động server. Không cần thực thi SQL thủ công!.

# tạo tài khoản admin
-Đăng ký tài khoản: Truy cập http://localhost:3000/register
Tạo tài khoản với thông tin:

- name
- email
- password

Kết nối với MySQL (ví dụ: qua phpMyAdmin) và cập nhật quyền của user trong bảng users

UPDATE users SET role = 'admin' WHERE email = 'admin@example.com'; /// thay admin@example.com bằng email tạo ở trên

