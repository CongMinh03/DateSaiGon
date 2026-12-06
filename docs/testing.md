# Kiểm thử thực tế

Môi trường: Node 22.20, pnpm 10.28.2, MySQL 8.4 trong Docker tại loopback; Next.js dev và production build. Cập nhật theo phạm vi mới: gỡ lịch hẹn, thêm reviews realtime.

## Các nhóm kiểm tra

- `pnpm lint`: ESLint, không tắt rule để giấu lỗi.
- `pnpm typecheck`: strict TypeScript, types route do Next.js sinh.
- `pnpm test`: 19 unit tests cho weighted activity selection, quy đổi giá hai người, khoảng cách, normalize tiếng Việt, CSV, input/consent/version đánh giá, URL, giới hạn request và production rate-limit fail-closed.
- `pnpm test:integration`: MySQL thật, DB sessions, RBAC, favorites ownership, import preview/commit/dedup/audit, xác minh lại sau edit, soft archive, body limit và session expiry. Dọn bản ghi do test tạo.
- `pnpm test:e2e`: Chromium desktop + WebKit mobile. Home/filter/detail, random/đổi chỗ, guest/admin guards, route lịch hẹn đã gỡ, import/verify admin, no-overflow/no page errors, và reviews giữa hai browser contexts.
- `pnpm build`: Prisma generation, Next.js optimized production build.

## Kiểm thử realtime

Test tạo một địa điểm fixture riêng và database sessions ngắn hạn. Trình duyệt A đăng/sửa review bằng UI, B đang mở cùng địa điểm phải tự nhận nội dung/average/count mà không reload. Test thêm quyền sở hữu khi xóa, unique review, version cũ 409, admin ẩn/khôi phục, dữ liệu vẫn tồn tại sau reload, xóa thật và không thay đổi timestamp của dữ kiện địa điểm. Cả desktop và mobile chạy cùng luồng.

Không tạo review mẫu lâu dài hoặc login bypass trong ứng dụng. Dữ liệu test được xóa trong `finally`.

## Lỗi đã tìm thấy và sửa

- Normalize bỏ sót `Đ` viết hoa: dùng thay thế không phân biệt hoa/thường.
- Locator import không tìm đúng label textarea: test chuyển sang role textbox và accessible name đúng, giữ nguyên các assertion import/verify.
- Route lịch hẹn đã gỡ bị catch-all trang thông tin xử lý 404 sau streaming, trả status 200: thay catch-all trang thông tin bằng ba route tĩnh about/privacy/terms, để route không tồn tại trả 404 thật.
- Sau thay schema cần generate Prisma và khởi động lại dev server để không giữ client cũ trong global cache.

## Giới hạn kiểm chứng

Chưa kiểm tra Google OAuth với provider thật, Upstash cloud thật, deployment Vercel, load hàng nghìn SSE connections, backup/restore hay pentest độc lập. Preview Chrome của người dùng có extension sửa DOM gây warning hydration; clean-browser Playwright kiểm tra không có application page errors. Không sửa/hạ bảo vệ ứng dụng để che warning của extension.

Kết quả chi tiết của lần chạy gần nhất nằm ở terminal và `test-results/` (gitignored); CI chưa chạy trên GitHub khi chưa push repository.

## Kết quả cuối ngày 06/12/2026

Lint và TypeScript: đạt. Unit: **19/19**. Integration MySQL: đạt. E2E: **14/14**, gồm luồng reviews trên desktop và mobile, mỗi luồng dùng hai browser contexts độc lập. Production build: thành công với các route reviews/SSE và không còn route lịch hẹn. Đây là kết quả local, chưa phải kết quả triển khai Vercel hoặc OAuth provider thật.

## Cập nhật đăng nhập truyền thống

OAuth đã tạm tắt. Kiểm tra local sau thay đổi: 21/21 unit tests, integration MySQL, lint, TypeScript và production build đạt. `tests/e2e/auth.spec.ts`: 2/2 đạt trên Chromium desktop và WebKit mobile, bao gồm đăng ký, xác nhận sai, tên trùng không phân biệt hoa/thường, hash trong DB, Origin khác site, đăng nhập sai/đúng, duy trì phiên, chặn quyền admin và thu hồi phiên khi đăng xuất. Các con số E2E ở mục trước là kết quả lịch sử; không chạy lại toàn bộ suite giao diện trong lần thay đổi auth này.
