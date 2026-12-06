# Nguồn và quy trình dữ liệu

## Seed thật

`pnpm db:seed:verified` ghi 3 bản ghi có `isIllustrative=false`. Dữ kiện được tra cứu trên website chính thức ngày **06/12/2026 (Asia/Ho_Chi_Minh)**; không sao chép ảnh hoặc đoạn giới thiệu. Nội dung mô tả ngắn do dự án biên soạn. 90 phút là thời lượng gợi ý của ứng dụng, không phải cam kết của địa điểm.

| Địa điểm                        | Dữ kiện đã kiểm tra                                                                                           | Nguồn                                                                                           |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Bảo tàng Chứng tích Chiến tranh | 28 Võ Văn Tần, Phường Xuân Hòa; 7:30–17:30 hằng ngày; vé phổ thông 60.000đ/người theo biểu áp dụng 01/10/2026 | [Website vé chính thức](https://ticket.baotangchungtichchientranh.vn/terms-and-conditions.html) |
| Dinh Độc Lập                    | Cổng 135 Nam Kỳ Khởi Nghĩa, Bến Thành; 7:00–18:00; vé người lớn 40.000đ chỉ Dinh, 80.000đ gồm nhà trưng bày   | [Giờ và giá chính thức](https://dinhdoclap.gov.vn/en/visiting-hours/)                           |
| Bảo tàng Lịch sử TP.HCM         | Số 2 Nguyễn Bỉnh Khiêm; giữ cách ghi địa chỉ trên nguồn; thứ Ba–Chủ nhật 8:00–11:30, 13:00–17:00; giá để null | [Website bảo tàng](https://www.baotanglichsutphcm.com.vn/)                                      |

Bảo tàng Lịch sử có nghỉ trưa; schema giờ mở cửa hiện chỉ một khoảng/ngày, vì vậy chưa điền openingHours thay vì nối sai hai ca. Giá Dinh dùng mức cao nhất 80.000đ/người khi tính ngân sách. Tình trạng VERIFIED nghĩa là đối chiếu nguồn nêu trên, không phải khảo sát tận nơi hoặc bảo đảm luôn mở cửa.

`sourceUrl`, `lastCheckedAt`, `verifiedAt`, `licenseInformation` được lưu. Không xác nhận quyền tái sử dụng ảnh do chỉ thấy ảnh công khai. Không có Facebook/Instagram giả. Link website chính thức chỉ hiển thị sau xác minh. Maps dùng query địa chỉ thực, không khẳng định đó là Place ID đã đối soát.

## Seed minh họa

`pnpm db:seed` với `DEMO_MODE=true`: 36 bản ghi giả lập rõ nhãn, không đưa vào production, không có Maps. Có 3 lựa chọn cho mỗi hoạt động để kiểm thử đổi chỗ, giá và bộ lọc. `VERIFIED` trong fixtures chỉ là trạng thái phục vụ bài test; cờ `isIllustrative` luôn tách chúng khỏi kho thật. Không dùng số lượng fixtures làm chỉ tiêu dữ liệu thực tế.

## Import và xác minh

1. Thu thập thông tin được phép sử dụng, giữ nguồn và quyền dữ liệu. Không crawl Google Maps, Facebook hoặc TikTok; không vượt CAPTCHA.
2. Dùng `docs/import-example.json` hoặc CSV với header tương ứng. ID hoạt động lấy từ `/api/activities` hay admin.
3. Preview server: Zod, giới hạn dòng/dung lượng, kiểm tra hoạt động tồn tại, trùng slug và fingerprint tên+địa chỉ chuẩn hóa.
4. Commit 100 dòng tối đa trong transaction; không ghi đè bản ghi đã có. Tất cả PENDING, có ImportJob/AuditLog. Nếu một dòng sai, không commit batch.
5. Admin kiểm tra nguồn, địa chỉ, chi phí, đơn vị giá, giờ và license; mới chuyển VERIFIED. Nội dung được sửa lại sẽ trở về PENDING. Địa điểm CLOSED không được đề xuất.
6. Cập nhật NEEDS_UPDATE khi nguồn không còn tin cậy. Cần lịch kiểm tra nguồn định kỳ trước vận hành thực tế.

Retry: gửi lại batch sẽ báo trùng, không tạo thêm bản ghi; không có idempotency key cho job. Khôi phục: backup DB / kiểm tra audit và ẩn bản ghi mới; chưa có rollback theo job tự động. Dedup hiện tên+địa chỉ và slug; chưa fuzzy/geo/external-ID matching.

Worker Python/OSM/Places và hàng đợi discovery chưa được triển khai. Khi triển khai cần chạy ngoài Vercel, kiểm tra robots/ToS/license, giới hạn tốc độ, chặn DNS/IP private và redirect khi fetch. API hiện **không fetch URL** nên không có HTTP crawler surface để tuyên bố đã kiểm thử SSRF.

Không có review seed. Đánh giá là dữ liệu do người dùng đăng sau khi đồng ý công khai, không lấy/sao chép nhận xét từ Google Maps. Đánh giá của thành viên không đồng nghĩa xác minh đã đến địa điểm.
