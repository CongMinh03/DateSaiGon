# Roadmap và phạm vi bàn giao

## Phase 1 — Foundation

Đã có Next.js/TS strict/Tailwind, design tokens, typography, mascot SVG nguyên bản, schema/migration MySQL, Docker local, lint/format và cấu trúc modules. Schema tập trung MVP; brands/tags/images/couple/discovery còn thiếu.

## Phase 2 — Core

Đã có homepage, activity listing/detail, place search/detail, pagination, budget/area/category/indoor, activity-first random, đổi chỗ, Maps cho dữ liệu thật. Còn mood/time/radius filtering, 11 chế độ random, scoring/ranking theo nhóm và geo queries.

## Phase 3 — Data

Đã có admin CRUD địa điểm/danh mục/hoạt động, CSV/JSON preview/import, nguồn, xác minh, dedup cơ bản, audit, collection pages và số lưu. Còn Excel, tag/brand/image management, collection editor, discovery worker, fuzzy/coordinate dedup, import rollback UI, report resolution, admin pagination UI và 100k load test.

## Phase 4 — User

Đã có tích hợp Google OAuth bằng Auth.js, database sessions, favorites, report, đánh giá lưu MySQL và realtime SSE. Đã kiểm thử phiên DB; chưa kiểm thử Google sign-in thật. Còn profile/settings, tự xóa tài khoản, lịch sử và chia sẻ riêng.

## Phase 5 — Production

Đã có build, tests, CI, security guards, health, SEO cơ bản, tài liệu deploy. Chưa có Vercel deployment/managed DB/Redis/OAuth thực tế, monitoring, policy vận hành, backup restore, perf/security/accessibility audit.

## Phase 6 — Advanced

Chưa triển khai Couple Space, LoveMatch, LoveQuest, passport/badges, tự động discovery, thời tiết hoặc personalization. Không đưa nút giả cho những tính năng chưa hoạt động.

## Các đầu vào còn cần

- Google OAuth credentials và domain/callback thực tế.
- Vercel/GitHub project được kết nối; managed MySQL và Upstash của môi trường triển khai.
- Nguồn dữ liệu đủ quyền sử dụng, người kiểm duyệt và nhiều địa điểm thật cho mỗi hoạt động.
- Quyết định vận hành: liên hệ hỗ trợ, retention, xóa tài khoản, chủ sở hữu backup/monitoring.

Chỉ ba địa điểm thật không đáp ứng tiêu chí kho địa điểm MVP; không tính 36 fixtures là thành tích dữ liệu. Các tính năng nâng cao chưa được đánh dấu hoàn thành.

## Điều chỉnh theo yêu cầu mới

Lên lịch hẹn đã bị loại khỏi phạm vi và gỡ khỏi app/API. Đã thay bằng đánh giá realtime: 1–5 sao, nội dung, sửa/xóa, ownership, version conflict, average/distribution, SSE reconnect và moderation. Không xem Date Planner là việc cần làm tiếp.
