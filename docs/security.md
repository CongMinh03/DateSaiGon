# Bảo mật và giới hạn đã biết

## Đã triển khai

- Zod validate độ dài, enum, số nguyên VND, ngân sách, giờ/ngày, URL và batch. Body stream tối đa 128 KB; max 100 dòng import.
- Database session với token ngẫu nhiên 256 bit; tra lại user/role hiện tại trên server; API favorites/reviews dùng userId từ session. Không nhận userId tự khai từ client.
- Admin layouts **và pages** kiểm tra quyền trước đọc; mọi admin API kiểm tra ADMIN. Không có admin bypass, seed mật khẩu hoặc endpoint tự nâng quyền.
- Origin chính xác cho mutations, kiểm tra Origin cho cả đăng ký/đăng nhập/đăng xuất. DB queries Prisma và `$queryRaw` tagged template cố định cho health. Không nối SQL từ người dùng.
- React escape text; không dangerouslySetInnerHTML. HTTPS URL nguồn, không tự fetch URL hoặc render HTML nguồn.
- CSP frame-ancestors/object-src/base-uri, HSTS, nosniff, Referrer-Policy, Permissions-Policy; font tự host.
- Upstash distributed sliding window production; local Map chỉ development. API fail closed nếu thiếu cấu hình Redis; log lỗi chỉ tên, không stack/connection string trả client.
- Không GPS, không công khai dữ liệu tài khoản, không cache private response. Xóa/ẩn quản trị có xác nhận và audit; import transaction không ghi đè dữ liệu cũ.
- `.env` bị gitignore; `.env.example` không secret. Docker bind MySQL loopback, user ứng dụng riêng.

## Chưa đủ để chứng nhận production

- CSP script-src còn unsafe-inline cho Next.js; cần nonce/strict CSP audit trước phát hành. Header không thay thế XSS testing.
- Rate-limit theo user/IP trên Vercel; ngoài Vercel production dùng bucket chung bảo thủ. Cần cấu hình trusted proxy khi self-host, không tin header client tự gửi.
- Role MODERATOR/CONTRIBUTOR chưa có action matrix riêng. Session revoke UI và xóa toàn bộ tài khoản chưa có.
- OAuth tạm tắt. Mật khẩu hash scrypt N=32768/r=8/p=3, salt ngẫu nhiên 16 byte; so sánh timing-safe. Không trả hash qua session/API. Chưa có khôi phục mật khẩu hoặc email.
- Chưa có signed image upload, MIME/content checks hoặc crawler. Không tuyên bố đã test các bề mặt chưa tồn tại.
- URL validation giảm protocol/userinfo/private-literal rủi ro nhưng không phải DNS-aware SSRF defense. Phải bổ sung trước bất kỳ tính năng fetch URL nào.
- Chưa audit dependency CVE đầy đủ, pentest độc lập, load/DoS test, backup restore drill hoặc accessibility audit WCAG AA toàn diện.
- Mô tả policies hiện là bản phát triển, cần chính sách vận hành và đầu mối hỗ trợ trước khi thu nhận người dùng thật.

Không tuyên bố hệ thống an toàn tuyệt đối. Xem tests thực thi và kết quả trong `docs/testing.md`.

## Bảo vệ đánh giá

Mỗi account/place có unique constraint. POST/PATCH/DELETE kiểm tra session, Origin, rate limit và ownership; update dùng optimistic version để tránh hai tab ghi đè nhau. SSE chỉ select tên hiển thị/nội dung/sao/thời gian, không chứa email, userId hay session. Admin moderation có audit và tăng revision; nội dung bị ẩn bị loại khỏi cả danh sách lẫn tổng điểm. Chưa xác minh việc ghé thăm thực tế hoặc chống đánh giá phối hợp nhiều tài khoản.
