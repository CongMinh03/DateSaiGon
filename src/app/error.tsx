'use client';
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="page-shell content-page">
      <div className="empty" style={{ marginTop: 40 }}>
        <h1>Tụi mình cần một chút thời gian.</h1>
        <p>Dữ liệu hiện chưa sẵn sàng. Vui lòng thử lại sau.</p>
        <button
          className="button button-primary"
          onClick={reset}
          style={{ marginTop: 20 }}
        >
          Thử lại
        </button>
      </div>
    </div>
  );
}
