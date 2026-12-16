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
        text: 'Thông tin được tổng hợp từ OpenStreetMap (© OpenStreetMap contributors, ODbL) và các nguồn ghi trên trang địa điểm. Hình vẽ hoạt động là minh họa.',
      },
      {
        heading: 'Giá và thông tin',
        text: 'Giá chỉ mang tính tham khảo. Giờ mở cửa có thể thay đổi. Luôn liên hệ cơ sở trước khi tới.',
      },
    ],
  },
  privacy: {
    title: 'Quyền riêng tư của bạn',
    sections: [
      {
        heading: 'Dữ liệu sử dụng',
        text: 'Địa điểm đã lưu chỉ nằm trong trình duyệt của bạn. Xóa dữ liệu trang web sẽ xóa danh sách này.',
      },
      {
        heading: 'Vị trí',
        text: 'Bạn chọn khu vực thủ công. Ứng dụng không yêu cầu truy cập GPS.',
      },
      {
        heading: 'Nhạc và liên kết ngoài',
        text: 'Trình phát nhạc YouTube và các trang liên kết ngoài có chính sách bảo mật riêng.',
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
