# Đánh giá địa điểm realtime

Không dùng review mẫu, số sao ngẫu nhiên hay cập nhật chỉ trong bộ nhớ trình duyệt. Review được ghi thật vào MySQL và các trình duyệt đang xem địa điểm nhận thay đổi qua Server-Sent Events (SSE).

## Luồng

1. Thành viên đăng nhập, chọn 1–5 sao, tên hiển thị và nội dung, đồng ý công khai.
2. Server kiểm tra phiên, Origin, quyền, rate-limit và schema. Unique `(userId, placeId)` ngăn nhiều đánh giá cho cùng địa điểm.
3. Transaction ghi Review và tăng `Place.reviewVersion`. Việc tăng revision không làm thay đổi ngày cập nhật thông tin địa điểm.
4. SSE connection kiểm tra revision trong MySQL mỗi **2 giây**. Khi có thay đổi, server gửi danh sách 20 đánh giá mới nhất, tổng số, trung bình và phân bố sao của tất cả đánh giá công khai.
5. Client nhận và hiển thị không reload. Không dùng event bus nằm trong RAM, nên các server instance đều quan sát được thay đổi trong DB chung.

Đây là cập nhật gần thời gian thực bằng SSE với phát hiện thay đổi trong DB theo chu kỳ, **không phải WebSocket/push tức thời từ MySQL**. Độ trễ thông thường khoảng 0–2 giây cộng thời gian truy vấn/mạng, chưa có SLA. Nói rõ giới hạn này khi triển khai.

## Tính đúng và quyền riêng tư

- Snapshot đọc transaction isolation RepeatableRead để danh sách/count/average/revision nhất quán.
- Điểm trung bình tính từ số sao thực; không có đánh giá thì hiển thị dấu `—`, không dựng rating 5.0.
- Chỉ tên hiển thị được người viết nhập và nội dung/sao/thời gian được phát công khai. Không select email, userId, avatar riêng hoặc token.
- Mỗi đánh giá có version; chỉnh sửa với version cũ trả 409. Người dùng khác không được sửa/xóa, kể cả biết ID.
- Admin ẩn/khôi phục có audit; review bị ẩn không tính vào điểm và không được SSE gửi công khai. Chủ bài có thể sửa nội dung bị ẩn nhưng không tự xuất bản lại.
- Review của thành viên không có nghĩa đã xác minh thực sự ghé địa điểm.
- Các fixture E2E được tạo và dọn trong test; không seed nhận xét vào website.

## Kết nối và vận hành

Stream có heartbeat, `no-store/no-transform` và `X-Accel-Buffering: no`. Tự đóng sau 45 giây; EventSource kết nối lại với retry 2 giây để phù hợp function timeout. Reconnect luôn đọc snapshot mới, không phụ thuộc replay log. Tab ẩn tạm đóng stream và kết nối lại khi hiện. Abort/cancel dọn timer; lỗi hiển thị trạng thái kết nối lại, không hiện badge live giả. Địa điểm bị ẩn/đóng làm client ngừng stream và xóa nội dung đánh giá đang hiển thị.

Khoảng 1 query/2 giây/stream khi không có thay đổi; khi có thay đổi thêm các query aggregate/list. Thiết kế này phù hợp bản đầu có lưu lượng thấp, chưa load-test đông người. Trước quy mô lớn cần shared pub/sub hoặc dịch vụ realtime chuyên dụng; không dùng MySQL polling per-viewer cho hàng chục nghìn kết nối.

Người dùng đăng ký tên đăng nhập/mật khẩu tại `/register` để đăng nhập/đăng đánh giá; OAuth đã tạm tắt. E2E tạo database session ngắn hạn trong môi trường cục bộ để kiểm tra luồng có quyền, không thêm login bypass vào ứng dụng.

Tài liệu đối chiếu: [MDN SSE](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events), [Vercel streaming functions](https://vercel.com/docs/functions/streaming-functions).
