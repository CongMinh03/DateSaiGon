# Hẹn Đâu Đây? 💞

> **DateSaiGon** — tìm một cuộc hẹn vừa vặn cho hai đứa, rồi kể lại trải nghiệm của mình.

<p align="center">
  <img src="public/illustrations/couple.svg" alt="Thỏ Hồng và Gấu Kem mở hộp quà tình yêu" width="420" />
</p>

<p align="center">
  <a href="#chạy-tại-máy">Chạy local</a> ·
  <a href="#chức-năng-đã-có">Tính năng</a> ·
  <a href="docs/realtime-reviews.md">Đánh giá realtime</a> ·
  <a href="docs/deployment.md">Triển khai</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-black?logo=next.js" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white" alt="TypeScript strict" />
  <img src="https://img.shields.io/badge/MySQL-8.4-4479A1?logo=mysql&logoColor=white" alt="MySQL 8.4" />
  <img src="https://img.shields.io/badge/tests-19%20unit%20%2B%2014%20E2E-65A987" alt="19 unit and 14 E2E tests" />
</p>

Hôm nay hai đứa mình đi đâu? Hẹn Đâu Đây? giúp các cặp đôi khám phá hoạt động, tìm địa điểm đã xác minh và chia sẻ cảm nhận thật. Sản phẩm không phải ứng dụng ghép đôi người lạ.

Ứng dụng khám phá hoạt động hẹn hò cho cặp đôi tại TP.HCM. Next.js App Router, React, TypeScript strict, Tailwind 4, Motion, Lucide, Prisma 6 và **MySQL 8.4 thật**.

## Mục lục

- [Chạy tại máy](#chạy-tại-máy)
- [Chức năng đã có](#chức-năng-đã-có)
- [Dữ liệu](#hai-chế-độ-dữ-liệu)
- [Kiểm tra](#kiểm-tra)
- [Giới hạn](#giới-hạn-và-việc-còn-lại)
- [Tài liệu](#tài-liệu)

**Trạng thái:** bản phát triển có luồng end-to-end, đánh giá realtime và database, chưa phải bản production hoàn chỉnh. Không đánh dấu toàn bộ MVP acceptance criteria đã đạt: dữ liệu thật mới có 3 địa điểm và các giới hạn bên dưới còn tồn tại.

## Chạy tại máy

Yêu cầu Node 22.20+, pnpm 10.28.2 và Docker Desktop. Nếu chưa có pnpm, thay `pnpm` bằng `npx --yes pnpm@10.28.2`.

```sh
pnpm install --frozen-lockfile
cp .env.example .env
# Điền mật khẩu MySQL cục bộ của riêng bạn.
docker compose up -d
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm db:seed:verified
pnpm dev
```

Mở http://localhost:3000. Docker chỉ bind MySQL vào `127.0.0.1:3307`. Dữ liệu nằm trong Docker volume `henho_datequest_mysql`; `docker compose down` không xóa volume. Không chạy `down -v` nếu cần giữ dữ liệu.

Máy đang được triển khai đã có `.env` riêng, khóa ngẫu nhiên và MySQL container của dự án; không cần sao chép đè `.env`. Không có thông tin xác thực dịch vụ bên ngoài nào được giả lập.

## Hai chế độ dữ liệu

- `DEMO_MODE=true` **chỉ ở development**: 36 địa điểm minh họa, 12 hoạt động thuộc 6 danh mục. Tất cả đều gắn nhãn. Không có Google Maps hoặc booking cho bản ghi minh họa.
- `DEMO_MODE=false`: chỉ địa điểm thật đang hoạt động, đã xác minh. Seed thật có 3 địa điểm thuộc nhóm tham quan di sản, kiểm tra website chính thức ngày 06/12/2026. Xem [nguồn dữ liệu](docs/data.md). Khởi động lại server sau khi đổi biến môi trường.
- Production luôn loại bản ghi minh họa, kể cả vô tình đặt `DEMO_MODE=true`. Không có fallback dùng database giả. Lỗi DB hiển thị trạng thái không sẵn sàng.
- Seed không ghi đè bản ghi đã tồn tại. Giá chưa biết là `null`; `0` chỉ dùng khi nguồn xác nhận miễn phí. Hình ảnh hiện là minh họa hoạt động tự tạo, không giả làm ảnh địa điểm.

## Chức năng đã có

Theo yêu cầu cập nhật: **đã gỡ chức năng lên lịch hẹn** (giao diện, trang và API). Hai bảng lịch trình cũ chỉ được giữ như dữ liệu legacy để tránh migration xóa dữ liệu; ứng dụng không còn truy cập chức năng đó.

- Trang chủ responsive với mascot SVG nguyên bản, font Nunito/Be Vietnam Pro tự host, quick filters và mobile navigation.
- Danh mục/hoạt động lấy từ MySQL; tìm địa điểm, lọc khu vực/ngân sách/danh mục/không gian, phân trang phía server, trang chi tiết, Maps cho địa điểm thật, liên kết nguồn.
- Random **hoạt động trước**, giảm trọng số hoạt động vừa xuất hiện; sau đó chọn tối đa 5 địa điểm không trùng. Đổi địa điểm giữ hoạt động, xử lý khi hết lựa chọn.
- Đăng ký/đăng nhập bằng tên đăng nhập và mật khẩu; hash scrypt có salt riêng, database sessions 7 ngày, hết hạn/đăng xuất. OAuth tạm tắt.
- Yêu thích và báo cáo sai dữ liệu có kiểm tra phiên trên server.
- Đánh giá 1–5 sao, nhận xét, tên hiển thị có đồng ý công khai; mỗi tài khoản một đánh giá/địa điểm. Sửa/xóa có ownership và version chống ghi đè. SSE cập nhật danh sách, điểm trung bình và phân bố sao giữa các trình duyệt khoảng 2 giây; có kết nối lại và trạng thái mất mạng. Admin ẩn/khôi phục có audit. Không seed đánh giá hoặc số sao. Xem [realtime](docs/realtime-reviews.md).
- Admin: thống kê, tạo/sửa/ẩn địa điểm, kiểm duyệt; CRUD danh mục/hoạt động; JSON/CSV import có preview, validation từng dòng, chống trùng, transaction và audit log. Form quản trị hiện dùng JSON editor có schema phía server.
- Collections và trang được yêu thích theo số lượt lưu thực tế, không dựng số trending.
- Kiểm tra Origin, Zod, body limit, phân quyền/ownership, Prisma queries, security headers, Upstash rate limiting. Production chưa cấu hình Upstash sẽ từ chối API thay vì dùng bộ nhớ cục bộ.

## Xác thực và quản trị

Mở `/register`: chỉ cần tên đăng nhập, mật khẩu và xác nhận mật khẩu. Tên đăng nhập dài 3–30 ký tự (chữ không dấu, số, `_`), không phân biệt hoa/thường. Mật khẩu dài 8–128 ký tự, lưu bằng scrypt (N=32768, r=8, p=3) với salt ngẫu nhiên; không lưu mật khẩu xác nhận. Đăng ký xong đăng nhập tại `/login`. Không cần email hay Google credentials. Chưa có khôi phục mật khẩu vì chưa thu thập email.

Cookie phiên HttpOnly, SameSite=Lax, Secure ở production; phiên lưu MySQL và bị thu hồi khi đăng xuất. Cấu hình `DATABASE_URL`, `NEXT_PUBLIC_APP_URL` và Upstash khi deploy production.

Sau khi người dùng đăng ký, cấp quyền quản trị bằng công cụ vận hành trong môi trường tin cậy:

```sh
pnpm exec tsx scripts/set-admin.ts ten_dang_nhap
```

Không có mật khẩu admin mặc định, đăng nhập bypass hoặc API công khai để nâng quyền. Admin đọc/ghi đều kiểm tra quyền ở server.

## Kiểm tra

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm build
# Dev server + MySQL + DEMO_MODE=true cần đang chạy:
pnpm test:integration
pnpm exec playwright install chromium webkit
pnpm test:e2e
```

Integration tests tạo bản ghi/phiên ngẫu nhiên trong DB cục bộ, kiểm tra RBAC, ownership, import, audit và session expiry rồi dọn đúng dữ liệu do test tạo. E2E auth kiểm tra đăng ký, đăng nhập sai/đúng, session và đăng xuất. E2E chạy Chromium desktop và WebKit mobile. Xem [kiểm thử](docs/testing.md).

## Tài liệu

| Tài liệu | Nội dung |
| --- | --- |
| [Kiến trúc & ERD](docs/architecture.md) | Module, luồng dữ liệu và schema |
| [API](docs/api.md) | Endpoint, quyền và response lỗi |
| [Đánh giá realtime](docs/realtime-reviews.md) | SSE, revision, ownership và moderation |
| [Dữ liệu](docs/data.md) | Nguồn, license và quy trình xác minh |
| [Bảo mật](docs/security.md) | Những lớp bảo vệ và giới hạn đã biết |
| [Kiểm thử](docs/testing.md) | Lệnh chạy và bằng chứng kiểm tra |
| [Triển khai](docs/deployment.md) | Vercel, MySQL managed và rollback |
| [Roadmap](docs/roadmap.md) | Phạm vi đã làm và phần còn lại |

## Cấu trúc chính

```text
src/app/        Trang, metadata và Route Handlers
src/components/ UI, mascot và trải nghiệm đánh giá
src/server/     Catalog, import, auth và review snapshots
prisma/         Schema, migrations và seed dữ liệu
tests/          Unit, integration và Playwright E2E
docs/           Kiến trúc, API, bảo mật và vận hành
```

## Giới hạn và việc còn lại

- Chưa deploy Vercel hoặc kết nối managed MySQL/Upstash thật. Build thành công không đồng nghĩa đã deploy.
- Kho dữ liệu thật còn nhỏ, mới có 1 hoạt động với 3 địa điểm; chưa đạt yêu cầu nhiều lựa chọn thật cho mỗi hoạt động.
- Chưa có Couple Space/LoveMatch/mã mời, huy hiệu, passport, tự động discovery/crawler, ảnh upload, Excel import, map tương tác hoặc lịch sử khám phá riêng.
- Chưa có mood/time/personalization nâng cao và phân nhóm gợi ý theo gần nhất/trend/hidden gem. Sampling ứng viên hiện dùng cửa sổ 30 bản ghi; cần cải thiện độ đa dạng khi dữ liệu lớn.
- Giá riêng theo `place_activities` có cột schema nhưng engine hiện chỉ dùng giá cấp địa điểm. Admin không cung cấp chỉnh override này. Chưa có brands/tags/images/couple tables.
- Admin chưa có bảng sửa dạng form từng trường, UI quản lý collection/tag/nguồn độc lập, rollback import một nút, giải quyết report hoặc quản lý user; nhật ký lưu các thay đổi chính, chưa phải cơ chế restore đầy đủ.
- Chưa triển khai xóa tài khoản tự phục vụ, email/mật khẩu/reset password, giám sát Sentry, CSP nonce, audit accessibility toàn diện hoặc load test 100k địa điểm.

Chi tiết: [kiến trúc & ERD](docs/architecture.md), [API](docs/api.md), [triển khai](docs/deployment.md), [dữ liệu](docs/data.md), [bảo mật](docs/security.md), [roadmap](docs/roadmap.md).

## License & ghi chú

Mã nguồn hiện là bản phát triển nội bộ của DateQuest. Trước khi công khai, hãy bổ sung license chính thức, chính sách dữ liệu và thông tin liên hệ vận hành. Không sử dụng dữ liệu minh họa để quảng bá như địa điểm có thật.
