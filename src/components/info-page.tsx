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
        heading: 'Liên kết ngoài',
        text: 'Khi bạn mở liên kết ngoài, chính sách quyền riêng tư của trang đích sẽ áp dụng.',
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
        {info !== 'privacy' && (
          <>
            <section id="photo-credits">
              <h2>Ghi công hình ảnh</h2>
              <p>
                Ảnh{' '}
                <a href="https://commons.wikimedia.org/wiki/File:Ho_Chi_Minh_City,_Saigon_Centre,_2020-01_CN-01.jpg">
                  Saigon Centre
                </a>{' '}
                © Steffen Schmitz (Carschten) / Wikimedia Commons /{' '}
                <a href="https://creativecommons.org/licenses/by-sa/4.0/">
                  CC BY-SA 4.0
                </a>. Ảnh đã được thu nhỏ và có thể được cắt theo khung hiển thị.
              </p>
              <p>
                Ảnh có nhãn “Minh họa” mô tả loại hoạt động. Không dùng những
                ảnh này để nhận diện cơ sở.
              </p>
            </section>
            <section id="takedown">
              <h2>Yêu cầu chỉnh sửa hoặc gỡ bỏ</h2>
              <p>
                <a href="https://github.com/CongMinh03/DateSaiGon/issues/new">
                  Gửi yêu cầu trên GitHub
                </a>{' '}
                kèm đường dẫn địa điểm, nội dung cần sửa hoặc gỡ và lý do.
                Nếu liên quan đến bản quyền, hãy kèm đường dẫn tác phẩm gốc
                và cho biết bạn là tác giả hay người đại diện.
              </p>
              <p>
                Yêu cầu được đăng công khai. Đừng đưa số điện thoại, giấy tờ
                tùy thân hoặc tài liệu riêng tư vào bài viết.
              </p>
            </section>
          </>
        )}
      </article>
    </div>
  );
}
