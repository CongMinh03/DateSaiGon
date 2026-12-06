export const infoPages: Record<
  string,
  { title: string; sections: { heading: string; text: string }[] }
> = {
  about: {
    title: 'Một cuộc hẹn nhỏ, một câu chuyện dài.',
    sections: [
      {
        heading: 'Hẹn Đâu Đây? là gì?',
        text: 'Tụi mình giúp các cặp đôi khám phá hoạt động và địa điểm để dành thời gian cho nhau. Đây không phải dịch vụ ghép đôi người lạ. Chọn một hoạt động trước, tìm một góc hẹn sau.',
      },
      {
        heading: 'Nguồn dữ liệu',
        text: 'Địa điểm thực tế cần có nguồn, ngày kiểm tra và trạng thái xác minh. Dữ liệu minh họa được gắn nhãn, chỉ bật trong môi trường phát triển và bị loại khỏi truy vấn production. Hình minh họa hoạt động và mascot được tạo riêng cho dự án; không phải ảnh chụp cơ sở.',
      },
      {
        heading: 'Giá và thông tin',
        text: 'Giá chỉ mang tính tham khảo. Giờ mở cửa có thể thay đổi. Luôn liên hệ cơ sở trước khi tới. Dùng chức năng báo thông tin sai trên trang địa điểm để gửi yêu cầu kiểm tra.',
      },
    ],
  },
  privacy: {
    title: 'Quyền riêng tư của bạn',
    sections: [
      {
        heading: 'Dữ liệu sử dụng',
        text: 'Khi đăng ký, ứng dụng lưu tên đăng nhập và bản hash mật khẩu có salt riêng. Không lưu mật khẩu gốc hoặc mật khẩu xác nhận. Không yêu cầu email hay số điện thoại. Địa điểm yêu thích được giữ riêng tư. Khi bạn đồng ý đăng đánh giá, tên hiển thị do bạn chọn, số sao, nội dung và thời gian đánh giá sẽ được công khai. Email và thông tin đăng nhập không xuất hiện trong đánh giá.',
      },
      {
        heading: 'Vị trí và phiên đăng nhập',
        text: 'Bạn chọn khu vực thủ công. Ứng dụng không yêu cầu truy cập GPS. Cookie phiên đăng nhập dùng để xác thực; được bảo vệ bằng HttpOnly và Secure khi sử dụng HTTPS.',
      },
      {
        heading: 'Quản lý dữ liệu',
        text: 'Bạn có thể bỏ lưu địa điểm, sửa/xóa đánh giá của mình và đăng xuất. Luồng tự xóa toàn bộ tài khoản chưa được triển khai; bản phát hành công khai cần bổ sung đầu mối hỗ trợ và chính sách lưu giữ trước khi nhận người dùng thực tế.',
      },
    ],
  },
  terms: {
    title: 'Điều khoản sử dụng',
    sections: [
      {
        heading: 'Sử dụng thông tin',
        text: 'Hẹn Đâu Đây? cung cấp gợi ý hoạt động, không nhận đặt chỗ hay thanh toán. Bạn cần kiểm tra giá, giờ mở cửa và điều kiện dịch vụ trực tiếp với địa điểm.',
      },
      {
        heading: 'Nội dung đóng góp',
        text: 'Chỉ gửi thông tin bạn có quyền sử dụng, kèm nguồn để kiểm tra. Không gửi thông tin riêng tư của người khác. Thông tin địa điểm mới được kiểm duyệt trước khi công bố. Đánh giá được đăng công khai sau khi bạn đồng ý và có thể bị quản trị viên ẩn nếu vi phạm.',
      },
      {
        heading: 'Bản phát triển',
        text: 'Đây là bản phát triển. Các bản ghi gắn nhãn minh họa không đại diện cho địa điểm thật. Chức năng tài khoản chỉ khả dụng sau khi cấu hình dịch vụ xác thực.',
      },
    ],
  },
};
export function InfoPage({ info }: { info: 'about' | 'privacy' | 'terms' }) {
  const page = infoPages[info];
  return (
    <div className="page-shell content-page">
      <article className="prose">
        <h1>{page.title}</h1>
        {page.sections.map((s, i) => (
          <section key={s.heading} id={i === 1 ? 'data' : undefined}>
            <h2>{s.heading}</h2>
            <p>{s.text}</p>
          </section>
        ))}
      </article>
    </div>
  );
}
