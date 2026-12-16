# Hẹn Đâu Đây? · static-version

Chạy `npm run dev` để phát triển. Dùng `npm run build` và `npm start` để xem thư mục out trên máy. Không cần .env, Prisma generate, tài khoản hay database.

Dữ liệu công khai nằm ở prisma/data/hcm-places.json và prisma/data/activities.json. Mỗi slug địa điểm phải duy nhất. Đặt ảnh có quyền sử dụng trong public/uploads/places rồi ghi đường dẫn /uploads/places/ten-anh.jpg vào imageUrl. Build lại sau mỗi lần cập nhật.

Trên Vercel, chọn nhánh static-version, thư mục gốc của repo, preset Other, lệnh npm run build và thư mục out. vercel.json bật cleanUrls cho các liên kết trực tiếp. Không dùng nhánh main để triển khai phiên bản này.

Các route cũ được giữ ở src/app/_legacy, nằm ngoài bản xuất tĩnh. Danh sách yêu thích nằm riêng trong localStorage của từng trình duyệt và tên miền. Dữ liệu OpenStreetMap thuộc © OpenStreetMap contributors, ODbL 1.0, xem https://www.openstreetmap.org/copyright.

## Quản trị riêng

Chạy `npm run admin` để mở http://127.0.0.1:4174/admin/login trên máy. Lần chạy đầu tạo mã ngẫu nhiên trong `.local/admin-key` nếu chưa cấu hình biến môi trường. Trên macOS dùng `pbcopy < .local/admin-key` để sao chép. Không gửi mã qua chat hay commit mã.

Trên Vercel, triển khai từ mã nguồn nhánh static-version với vercel.json ở thư mục gốc. Đặt biến bí mật ADMIN_ACCESS_KEY cho Production thành 64 ký tự hex thường ngẫu nhiên (tạo bằng `openssl rand -hex 32`), rồi redeploy. Không đặt tiền tố NEXT_PUBLIC_. Nếu thiếu mã hoặc sai định dạng, các đường dẫn quản trị trả 404. Có thể đổi mã rồi triển khai lại để vô hiệu hóa phiên cũ trên bản mới. Chỉ tải thư mục out lên hosting tĩnh sẽ không có trang quản trị.

Mở /admin/login để nhập mã. Một mã dùng cho một quản trị viên, phiên có hiệu lực 60 phút. /admin và /admin/catalog kiểm tra cookie mỗi lần truy cập. Dữ liệu địa điểm hiển thị trên web vẫn là dữ liệu công khai.

## Lưu lên GitHub

Trên máy, chạy `gh auth login` nếu chưa đăng nhập GitHub CLI, sau đó chạy `npm run admin`. Khi có kết nối, quản trị đọc thẳng file trên nhánh `static-version` của CongMinh03/DateSaiGon. Những chỉnh sửa chưa commit trên máy không nằm trong danh sách đó.

Trên Vercel, tạo fine-grained personal access token cho riêng repo DateSaiGon, cấp Contents Read and write. Đặt biến bí mật `ADMIN_GITHUB_TOKEN` và `ADMIN_ACCESS_KEY` trong Production, rồi redeploy. Không đưa mã vào HTML, Git hoặc biến NEXT_PUBLIC_. Kết nối repo với Vercel và đặt Production Branch là `static-version` để commit kích hoạt triển khai. Giới hạn người được phép đẩy mã vào nhánh này vì mã chạy trên máy chủ có thể sử dụng token.

Trong /admin, thêm, sửa hoặc xóa địa điểm, sau đó chọn **Lưu lên GitHub** và xác nhận. Mỗi lần lưu tối đa 200 địa điểm, tạo một commit chỉ cho prisma/data/hcm-places.json. Kiểm tra Vercel Deployments để biết khi nào web cập nhật. Sau khi lưu từ admin, đồng bộ Git trước khi chỉnh dữ liệu trên máy. Nếu file trên GitHub đã đổi, xuất JSON giữ bản nháp, tải lại trang và áp dụng lại thay đổi. Khi chưa kết nối, có thể xuất JSON để cập nhật thủ công.
