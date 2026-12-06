# Triển khai Vercel

Chưa có deployment thực tế. Không cần đưa database lên Vercel: sử dụng managed MySQL 8.x bên ngoài, TLS, tài khoản ứng dụng không có quyền DDL/root; tài khoản migration tách riêng. Chọn vùng gần runtime, giới hạn pool phù hợp quota, backup/PITR và thử restore trước khi phát hành.

1. Đẩy repository vào GitHub sau khi kiểm tra không có `.env`, token hoặc data cá nhân.
2. Tạo project Vercel, framework Next.js, Node 22.x. Install `pnpm install --frozen-lockfile`, build `pnpm build`. Không static export.
3. Đặt `DATABASE_URL` theo chuỗi TLS của nhà cung cấp. Không dùng database localhost trong production.
4. Đặt `NEXTAUTH_SECRET` ngẫu nhiên ít nhất 32 byte, `NEXTAUTH_URL` và `NEXT_PUBLIC_APP_URL` đúng domain HTTPS; cấu hình Google client/callback `https://DOMAIN/api/auth/callback/google`.
5. Đặt `UPSTASH_REDIS_REST_URL` và `UPSTASH_REDIS_REST_TOKEN`. API production fail closed khi thiếu Redis. `DEMO_MODE=false`; production vẫn ép loại minh họa.
6. Chạy `pnpm db:migrate` riêng trong pipeline được kiểm soát với migration credentials; không chạy `db push`, reset hoặc migration tự động trong build. Kiểm tra SQL trước khi áp dụng.
7. `pnpm db:seed` chỉ taxonomy nếu demo tắt; `pnpm db:seed:verified` là bộ dữ kiện nhỏ có nguồn. Kiểm tra lại nguồn/ngày giá trước khi phát hành. Không chạy seed minh họa vào DB production.
8. Deploy, gọi `/api/health` và kiểm tra đăng nhập thật, đăng/sửa/xóa đánh giá và quan sát trên trình duyệt khác, admin, Origin, cookie Secure và 429 với Redis. Chỉ báo deploy thành công khi URL thực tế trả kết quả.
9. Gắn domain trong Vercel rồi cấu hình DNS theo hướng dẫn Vercel; cập nhật OAuth authorized redirect URI và các URL môi trường.

## Rollback và vận hành

Giữ deployment Vercel trước đó. Rollback code nếu migration vẫn tương thích. Không tự đảo migration làm mất dữ liệu; restore backup vào DB mới, kiểm chứng, chuyển kết nối có kiểm soát. Không in connection string/session/access token trong log. `/api/health` kiểm tra kết nối DB, không thay thế kiểm tra OAuth/Redis hoặc monitoring.

Các bước còn cần trước public release: kiểm thử OAuth callback thật, cấu hình backup và restore drill, lỗi/uptime monitoring, CSP nonce thay unsafe-inline, chính sách riêng tư có đầu mối liên hệ và cơ chế xóa tài khoản, review nguồn/giấy phép dữ liệu, kiểm tra tải và quota kết nối.

Tài liệu chính thức đã đối chiếu: [Next.js installation](https://nextjs.org/docs/app/getting-started/installation), [NextAuth server sessions](https://next-auth.js.org/configuration/nextjs), [Prisma v6 generators](https://www.prisma.io/docs/orm/v6/prisma-schema/overview/generators). Phiên bản thực tế nằm trong `pnpm-lock.yaml`; Prisma 6 được pin, không tự nâng lên major/RC mới.

SSE: route Node.js `maxDuration=60`, tự kết thúc stream sau 45 giây và EventSource tự kết nối lại sau 2 giây. Cần kiểm tra hạ tầng/proxy không buffer `text/event-stream` và thời lượng function thực tế. Với nhiều người xem đồng thời, chuyển sang managed pub/sub để giảm truy vấn MySQL; xem `docs/realtime-reviews.md`.
