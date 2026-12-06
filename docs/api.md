# API hiện có

JSON response thành công `{ "data": ... }`; lỗi `{ "error": "...", "details": [...]? }`. HTTP 400 validation, 401 thiếu/phiên hết hạn, 403 quyền/Origin, 404 không tìm thấy, 409 trùng/quan hệ khóa ngoại, 413 quá dung lượng, 429 rate limit, 503 dịch vụ chưa sẵn sàng. Unsupported HTTP verbs trả 405 từ Next.js; đường dẫn/verb không có handler nghiệp vụ trong catch-all hiện trả 404.

Mutations dùng `Content-Type: application/json` và `Origin` cùng `NEXT_PUBLIC_APP_URL`. Body được đọc stream, chặn quá 128 KB. Auth routes kiểm tra Origin và giới hạn body 4 KB. Không dùng URL fetch trong import.

| API                                                             | Quyền / chức năng                                            |
| --------------------------------------------------------------- | ------------------------------------------------------------ |
| GET /api/health                                                 | Kết nối MySQL                                                |
| GET /api/categories, /api/activities                            | Taxonomy                                                     |
| GET /api/places                                                 | q, area, category, activityId, budget, indoor, page; 12/page |
| GET /api/places/:id-or-slug                                     | Chi tiết công khai                                           |
| GET /api/collections                                            | Bộ sưu tập + tối đa 12 địa điểm mỗi bộ                       |
| GET /api/trending                                               | Tối đa 12 địa điểm có lượt lưu, thứ tự số lưu giảm dần       |
| POST /api/random/activity                                       | Bộ lọc + recent activity IDs (max 20)                        |
| POST /api/random/places                                         | Thêm activityId + exclude place IDs (max 20)                 |
| GET /api/favorites                                              | USER, tối đa 100 mục                                         |
| POST /api/favorites                                             | USER, `{placeId}`; upsert idempotent                         |
| DELETE /api/favorites/:placeId                                  | USER, bỏ lưu của mình                                        |
| POST /api/reports                                               | USER, placeId + reason 10–1000 ký tự                         |
| GET /api/admin/places?page=1                                    | ADMIN, 50/page                                               |
| POST /api/admin/places                                          | ADMIN, schema địa điểm, mặc định PENDING                     |
| PUT /api/admin/places/:id                                       | ADMIN, chỉnh đầy đủ, đưa về PENDING, giữ nguồn cũ            |
| PATCH /api/admin/places/:id                                     | ADMIN, verificationStatus/status, có audit                   |
| DELETE /api/admin/places/:id                                    | ADMIN, ẩn mềm bằng CLOSED                                    |
| POST /api/admin/import                                          | ADMIN, `{preview: true, rows: [...]}`; max 100               |
| POST /api/admin/categories, /api/admin/activities               | ADMIN, tạo taxonomy                                          |
| PUT/DELETE /api/admin/categories/:id, /api/admin/activities/:id | ADMIN, sửa/xóa chưa sử dụng                                  |
| GET /api/admin/reports, /api/admin/audit-logs                   | ADMIN, 100 mục gần nhất                                      |

## Địa điểm nhập

Các trường bắt buộc: name, slug, description, address, area, priceMin, priceMax, priceUnit, durationMinutes, activityIds, sourceUrl. URL HTTPS; licenseInformation mặc định chờ kiểm tra. openingHours tùy chọn: key 0 (Chủ nhật) đến 6, mỗi ngày `{open:540,close:1080}`. Chưa hỗ trợ nhiều khung/qua đêm.

CSV dùng tên cột cùng JSON. `activityIds` phân cách bằng `|`; giá trống thành null. Client đổi CSV sang JSON, server vẫn validate lại toàn bộ. Không nhận URL để tải dữ liệu; không chạy công thức Excel.

## Giới hạn

Chưa có API couple/match/invite/upload, user management hay export tài khoản. Route `/api/trending` dùng tổng lượt lưu, chưa time-decay score. Role CONTRIBUTOR/MODERATOR có trong enum nhưng hành động quản trị hiện yêu cầu ADMIN. Endpoint health không rate-limit để dùng với health probes.

## Đánh giá và realtime

| API                                | Quyền / chức năng                                                       |
| ---------------------------------- | ----------------------------------------------------------------------- |
| GET /api/places/:id/reviews        | Snapshot công khai + đánh giá của phiên hiện tại (nếu có), no-store     |
| GET /api/places/:id/reviews/stream | SSE snapshot công khai, cập nhật khoảng 2 giây, không có email/userId   |
| POST /api/places/:id/reviews       | USER, authorName/rating/content/consent:true; một đánh giá mỗi địa điểm |
| PATCH /api/reviews/:id             | USER sở hữu, thêm version; 409 nếu bản chỉnh sửa đã cũ                  |
| DELETE /api/reviews/:id            | USER sở hữu, xóa và phát cập nhật tổng/điểm                             |
| PATCH /api/admin/reviews/:id       | ADMIN, `{published:false}` để ẩn hoặc true để khôi phục; audit          |

Đánh giá: rating integer 1–5; tên 2–40 ký tự; nội dung 10–2000 ký tự; max body 16 KB. Tất cả được validate lại trên server. `/planner`, `/my-plans` và API lịch trình đã bị gỡ, không còn nhận yêu cầu.

### Tài khoản mật khẩu

- `POST /api/auth/register`: `{username, password, confirmPassword}` → 201; tên trùng 409, dữ liệu sai 400.
- `POST /api/auth/login`: `{username, password}` → cookie phiên 7 ngày; sai thông tin 401.
- `POST /api/auth/logout`: thu hồi phiên DB và xóa cookie.
- OAuth đã tạm tắt. Các API trên dùng Origin cùng site và rate limiting.
