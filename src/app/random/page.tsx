import { homeData } from '@/server/catalog';
import { RandomExperience } from '@/components/random-experience';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Hộp tình yêu' };
export default async function Page() {
  const data = await homeData();
  return (
    <div className="page-shell content-page">
      <div className="page-title">
        <span className="pill">Để bất ngờ dẫn lối</span>
        <h1>Hộp tình yêu của hai đứa</h1>
        <p>Không cần biết mình muốn gì. Chỉ cần sẵn sàng cho một điều mới.</p>
      </div>
      {data.demo && (
        <p className="notice">
          Đang thử với dữ liệu minh họa. Các gợi ý chưa phải địa điểm thực tế.
        </p>
      )}
      <RandomExperience areas={data.areas} categories={data.categories} />
    </div>
  );
}
