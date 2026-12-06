export default function Loading() {
  return <div className="page-shell content-page" role="status" aria-label="Đang tải địa điểm">
    <p>Đang tìm chỗ đi cho bạn…</p>
    <div className="place-grid" aria-hidden="true">
      {Array.from({ length: 6 }, (_, i) => <div className="panel" key={i} style={{ minHeight: 340, background: '#fce5ef' }} />)}
    </div>
  </div>;
}
