# Hẹn Đâu Đây? · static-version

Chạy `npm run dev` để phát triển. Dùng `npm run build` và `npm start` để xem thư mục out trên máy. Không cần .env, Prisma generate, tài khoản hay database.

Dữ liệu công khai nằm ở prisma/data/hcm-places.json và prisma/data/activities.json. Mỗi slug địa điểm phải duy nhất. Đặt ảnh có quyền sử dụng trong public/uploads/places rồi ghi đường dẫn /uploads/places/ten-anh.jpg vào imageUrl. Build lại sau mỗi lần cập nhật.

Trên Vercel, chọn nhánh static-version, thư mục gốc của repo, preset Other, lệnh npm run build và thư mục out. vercel.json bật cleanUrls cho các liên kết trực tiếp. Không dùng nhánh main để triển khai phiên bản này.

Các route cũ được giữ ở src/app/_legacy, nằm ngoài bản xuất tĩnh. Danh sách yêu thích nằm riêng trong localStorage của từng trình duyệt và tên miền. Dữ liệu OpenStreetMap thuộc © OpenStreetMap contributors, ODbL 1.0, xem https://www.openstreetmap.org/copyright.
