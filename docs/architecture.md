# Kiến trúc

Modular monolith. Server Components đọc catalog qua repository; client components chỉ giữ trạng thái tương tác. Route Handlers nhận request, kiểm tra phiên/quyền/Origin/rate-limit, validate Zod, gọi nghiệp vụ và Prisma. MySQL là nguồn dữ liệu duy nhất. Không ghi dữ liệu người dùng lâu dài vào filesystem hoặc browser localStorage.

```mermaid
flowchart TD
  Browser[React UI] --> Routes[Next.js Route Handlers]
  RSC[Server Components] --> Catalog[Catalog repository]
  Routes --> Security[Origin / session / RBAC / Zod / rate limit]
  Security --> Services[Random / reviews / import]
  Services --> Catalog
  Catalog --> Prisma[Prisma ORM]
  Prisma --> MySQL[(MySQL 8.4)]
  Security --> Redis[(Upstash Redis)]
  Browser --> Auth[Username / password / DB session]
  Auth --> MySQL
```

## ERD thực tế

```mermaid
erDiagram
  User ||--o{ Account : authenticates
  User ||--o{ Session : owns
  User ||--o{ Favorite : saves
  User ||--o{ Review : writes
  User ||--o{ RandomHistory : records
  User ||--o{ PlaceReport : submits
  Category ||--o{ Activity : contains
  Activity ||--o{ PlaceActivity : supports
  Place ||--o{ PlaceActivity : offers
  Place ||--o{ PlaceSource : cites
  Place ||--o{ PlaceLink : links
  Place ||--o{ Favorite : saved_by
  Place ||--o{ PlaceReport : reported
  Collection ||--o{ CollectionPlace : contains
  Place ||--o{ CollectionPlace : belongs_to
  Place ||--o{ Review : receives
```

`VerificationToken`, `AuditLog`, `ImportJob` là các bảng hỗ trợ. Schema là hợp đồng chính xác; không coi sơ đồ roadmap là bảng đã triển khai.

## Dữ liệu và index

utf8mb4 trong MySQL Docker và migration tạo bảng. Unique slug, fingerprint và quan hệ place/activity, collection/place, user/place. Index theo city/area/status/verification, activity, giá, user và createdAt. Giá VND integer, nullable. Source/link lưu riêng; không nhân bản địa điểm cho từng hoạt động.

Tìm kiếm hiện dùng `contains` và pagination 12; chưa FULLTEXT. Random lấy tối đa 500 hoạt động có địa điểm hợp lệ, chọn theo trọng số hoạt động rồi count/offset và đọc 30 ứng viên của riêng hoạt động. Không dùng `ORDER BY RAND()` toàn bảng. Offset/cap có giới hạn mở rộng; chưa chứng minh SLA cho 100k địa điểm.

## Phân chia mã

- `src/features/engine.ts`: hàm nghiệp vụ thuần, test độc lập.
- `src/server/catalog.ts`: điều kiện công khai, query, random service.
- `src/server/import.ts`: normalize/dedup, preview, transaction, audit.
- `src/server/http.ts`: error envelope, bounded body, quyền và rate limit.
- `src/lib`: Prisma, password/session, Zod, Upstash và tiện ích.
- `src/components`: UI có tương tác; `src/app`: pages/metadata/API.

Khi mở rộng, tách admin handlers khỏi catch-all route vào module services riêng. Worker discovery tương lai chạy ngoài Vercel; không có crawler ngầm trong request hiện tại.

## Realtime

SSE Route Handler riêng đọc `places.reviewVersion` mỗi 2 giây, gửi snapshot khi thay đổi. Ghi Review và tăng revision trong cùng transaction. Snapshot repeatable-read tính tổng/điểm từ MySQL; không dùng local state làm nguồn dữ liệu. Xem [thiết kế realtime](realtime-reviews.md). `DatePlan`/`DatePlanItem` là bảng legacy, không còn route hay code nghiệp vụ.
