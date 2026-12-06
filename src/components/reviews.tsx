'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  Star,
  MessageCircle,
  PenLine,
  Trash2,
  Send,
  Wifi,
  RefreshCw,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import type { ReviewItem, ReviewSnapshot } from '@/features/reviews/schema';
function Stars({ rating }: { rating: number }) {
  return (
    <span className="review-stars" aria-label={`${rating} trên 5 sao`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={16}
          fill={n <= rating ? 'currentColor' : 'none'}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}
export function Reviews({
  placeId,
  initial,
  mine: initialMine,
  signedIn,
  illustrative,
}: {
  placeId: string;
  initial: ReviewSnapshot;
  mine: ReviewItem | null;
  signedIn: boolean;
  illustrative: boolean;
}) {
  const router = useRouter();
  const [snapshot, setSnapshot] = useState(initial);
  const [mine, setMine] = useState(initialMine);
  const [connection, setConnection] = useState<
    'connecting' | 'live' | 'offline' | 'paused' | 'removed'
  >('connecting');
  const [editing, setEditing] = useState(false);
  const [rating, setRating] = useState(0);
  const [authorName, setAuthorName] = useState('');
  const [content, setContent] = useState('');
  const [consent, setConsent] = useState(false);
  const [version, setVersion] = useState<number | undefined>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  useEffect(() => {
    let source: EventSource | undefined;
    let disposed = false;
    let blocked = false;
    function connect() {
      if (disposed || document.hidden || blocked) return;
      source?.close();
      source = new EventSource(`/api/places/${placeId}/reviews/stream`);
      source.addEventListener('reviews', (event) => {
        if (disposed) return;
        try {
          const next = JSON.parse(
            (event as MessageEvent).data,
          ) as ReviewSnapshot;
          setSnapshot((prev) => (next.revision >= prev.revision ? next : prev));
          setConnection('live');
          if (signedIn)
            void fetch(`/api/places/${placeId}/reviews`)
              .then((r) => (r.ok ? r.json() : null))
              .then((result) => {
                if (!disposed && result) setMine(result.data.mine);
              })
              .catch(() => {});
        } catch {
          setConnection('offline');
        }
      });
      source.addEventListener('unavailable', (event) => {
        const data = JSON.parse((event as MessageEvent).data);
        if (data.removed) {
          blocked = true;
          source?.close();
          setConnection('removed');
          setSnapshot((prev) => ({
            ...prev,
            total: 0,
            average: null,
            items: [],
            distribution: [],
          }));
        } else setConnection('offline');
      });
      source.onerror = () => {
        if (!disposed && !blocked) setConnection('offline');
      };
    }
    function visibility() {
      if (document.hidden) {
        source?.close();
        setConnection('paused');
      } else {
        setConnection('connecting');
        connect();
      }
    }
    function online() {
      setConnection('connecting');
      connect();
    }
    connect();
    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('online', online);
    return () => {
      disposed = true;
      source?.close();
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('online', online);
    };
  }, [placeId, signedIn]);
  function begin() {
    setEditing(true);
    setRating(mine?.rating || 0);
    setAuthorName(mine?.authorName || '');
    setContent(mine?.content || '');
    setVersion(mine?.version);
    setConsent(false);
    setMessage('');
  }
  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!rating) {
      setMessage('Bạn hãy chọn từ 1 đến 5 sao nhé.');
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      const res = await fetch(
        mine ? `/api/reviews/${mine.id}` : `/api/places/${placeId}/reviews`,
        {
          method: mine ? 'PATCH' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            rating,
            authorName,
            content,
            consent,
            ...(mine ? { version } : {}),
          }),
        },
      );
      const result = await res.json();
      if (res.status === 401) {
        router.push('/login');
        return;
      }
      if (!res.ok) throw new Error(result.error);
      setMine(result.data.review);
      setSnapshot((prev) =>
        result.data.snapshot.revision >= prev.revision
          ? result.data.snapshot
          : prev,
      );
      setEditing(false);
      setMessage(
        result.data.review.published
          ? 'Đã lưu đánh giá. Cảm ơn bạn đã chia sẻ!'
          : 'Đã lưu chỉnh sửa. Đánh giá đang được quản trị viên kiểm duyệt.',
      );
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Chưa gửi được đánh giá.');
    } finally {
      setBusy(false);
    }
  }
  async function remove() {
    if (!mine || !confirm('Xóa đánh giá của bạn tại địa điểm này?')) return;
    setBusy(true);
    try {
      const res = await fetch('/api/reviews/' + mine.id, { method: 'DELETE' });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error);
      setMine(null);
      setEditing(false);
      setMessage('Đã xóa đánh giá của bạn.');
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Chưa xóa được.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <section
      id="reviews"
      className="reviews-section"
      aria-labelledby="reviews-heading"
    >
      <div className="section-heading">
        <div>
          <span className="eyebrow">CẢM NHẬN SAU MỘT CUỘC HẸN</span>
          <h2 id="reviews-heading">Hai đứa thấy thế nào?</h2>
          <p>Những chia sẻ chân thành từ người dùng.</p>
        </div>
        <span
          className={'live-badge ' + (connection === 'live' ? 'connected' : '')}
          role="status"
        >
          <Wifi size={14} />
          {connection === 'live'
            ? 'Đang cập nhật trực tiếp'
            : connection === 'connecting'
              ? 'Đang kết nối…'
              : connection === 'paused'
                ? 'Tạm dừng khi ẩn tab'
                : connection === 'removed'
                  ? 'Địa điểm đã ẩn'
                  : 'Đang kết nối lại…'}
        </span>
      </div>
      {illustrative && (
        <p className="notice">
          Đây là địa điểm minh họa. Đánh giá tại đây chỉ phục vụ thử nghiệm và
          không xuất hiện trong kho địa điểm thật.
        </p>
      )}
      {connection === 'removed' ? (
        <div className="empty">
          <p>
            Địa điểm không còn công khai. Đánh giá đã được ẩn khỏi trang này.
          </p>
        </div>
      ) : (
        <>
          <div className="reviews-overview">
            <div className="rating-summary">
              <strong data-testid="review-average">
                {snapshot.average === null ? '—' : snapshot.average.toFixed(1)}
              </strong>
              <Stars
                rating={
                  snapshot.average === null
                    ? 0
                    : Math.round(snapshot.average * 10) / 10
                }
              />
              <span data-testid="review-total">{snapshot.total} đánh giá</span>
            </div>
            <div className="rating-distribution">
              {snapshot.distribution.map((d) => (
                <div key={d.rating}>
                  <span>
                    {d.rating} <Star size={12} />
                  </span>
                  <div className="rating-track">
                    <span
                      style={{
                        width: snapshot.total
                          ? `${(d.count / snapshot.total) * 100}%`
                          : '0%',
                      }}
                    />
                  </div>
                  <span>{d.count}</span>
                </div>
              ))}
            </div>
            <div className="review-callout">
              <MessageCircle size={26} />
              <h3>Mỗi trải nghiệm đều đáng được lắng nghe.</h3>
              <p>
                Đánh giá từ tài khoản thành viên, chưa xác minh việc ghé thăm
                thực tế.
              </p>
              {signedIn ? (
                <button
                  className="button button-primary"
                  onClick={begin}
                  disabled={busy}
                >
                  <PenLine size={16} />
                  {mine ? 'Sửa đánh giá của bạn' : 'Viết đánh giá'}
                </button>
              ) : (
                <Link href="/login" className="button button-primary">
                  Đăng nhập để đánh giá
                </Link>
              )}
            </div>
          </div>
          {mine && !mine.published && (
            <p className="notice">
              Đánh giá của bạn đang bị ẩn bởi quản trị viên. Bạn vẫn có thể
              chỉnh sửa hoặc xóa.
            </p>
          )}
          {editing && (
            <form onSubmit={save} className="review-form panel">
              <h3>
                {mine
                  ? 'Chỉnh sửa cảm nhận của bạn'
                  : 'Chia sẻ một chút về trải nghiệm'}
              </h3>
              <fieldset className="rating-picker">
                <legend>Bạn chấm mấy sao?</legend>
                {[1, 2, 3, 4, 5].map((n) => (
                  <label key={n}>
                    <input
                      type="radio"
                      name="rating"
                      value={n}
                      checked={rating === n}
                      onChange={() => setRating(n)}
                      aria-label={`${n} sao`}
                      required
                    />
                    <Star
                      size={31}
                      fill={n <= rating ? 'currentColor' : 'none'}
                    />
                  </label>
                ))}
                <span>
                  {
                    [
                      'Chọn số sao',
                      'Chưa hài lòng',
                      'Cần cải thiện',
                      'Tạm ổn',
                      'Rất thích',
                      'Tuyệt vời',
                    ][rating]
                  }
                </span>
              </fieldset>
              <label className="field" htmlFor="review-author">
                Tên hiển thị công khai
              </label>
              <input
                className="control"
                id="review-author"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                minLength={2}
                maxLength={40}
                placeholder="Tên bạn muốn chia sẻ"
                autoComplete="nickname"
                required
              />
              <label className="field" htmlFor="review-content">
                Cảm nhận của bạn
              </label>
              <textarea
                className="control"
                id="review-content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                minLength={10}
                maxLength={2000}
                rows={5}
                placeholder="Không gian, dịch vụ, trải nghiệm… điều gì làm bạn nhớ nhất?"
                required
              />
              <small className="character-count">
                {content.length}/2.000 ký tự
              </small>
              <label className="consent">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  required
                />
                Tôi đồng ý công khai tên hiển thị, số sao và nội dung đánh giá
                này.
              </label>
              <div className="button-row">
                <button className="button button-primary" disabled={busy}>
                  <Send size={16} />
                  {busy ? 'Đang lưu…' : mine ? 'Lưu thay đổi' : 'Đăng đánh giá'}
                </button>
                <button
                  type="button"
                  className="button button-outline"
                  disabled={busy}
                  onClick={() => setEditing(false)}
                >
                  Hủy
                </button>
              </div>
            </form>
          )}
          {mine && (
            <div className="my-review-actions">
              <span>Đánh giá của bạn: {mine.rating}/5 sao</span>
              <button
                className="button button-ghost"
                disabled={busy}
                onClick={begin}
              >
                <PenLine size={14} />
                Sửa
              </button>
              <button
                className="button button-ghost"
                disabled={busy}
                onClick={remove}
              >
                <Trash2 size={14} />
                Xóa đánh giá của tôi
              </button>
            </div>
          )}
          <p className="feedback" role="status">
            {message}
          </p>
          <div className="review-list" aria-live="polite" aria-relevant="all">
            {snapshot.items.map((review) => (
              <article
                className="review-card"
                key={review.id}
                data-review-id={review.id}
              >
                <div className="review-author">
                  <span className="review-avatar" aria-hidden="true">
                    {review.authorName.charAt(0).toUpperCase()}
                  </span>
                  <div>
                    <h3>{review.authorName}</h3>
                    <time dateTime={review.updatedAt}>
                      {new Date(review.updatedAt).toLocaleDateString('vi-VN', {
                        timeZone: 'Asia/Ho_Chi_Minh',
                      })}
                      {review.version > 1 ? ' · đã chỉnh sửa' : ''}
                    </time>
                  </div>
                  <Stars rating={review.rating} />
                </div>
                <p className="review-content">{review.content}</p>
              </article>
            ))}
            {!snapshot.items.length && (
              <div className="empty">
                <MessageCircle />
                <h3>Chưa có đánh giá nào.</h3>
                <p>
                  Đã ghé nơi này? Hãy là người đầu tiên chia sẻ cảm nhận của
                  bạn.
                </p>
              </div>
            )}
          </div>
          {snapshot.total > 20 && (
            <p className="count-line">
              Hiển thị 20 đánh giá cập nhật gần nhất. Điểm trung bình được tính
              từ toàn bộ {snapshot.total} đánh giá công khai.
            </p>
          )}
          {connection === 'offline' && (
            <p className="feedback">
              <RefreshCw size={14} style={{ display: 'inline' }} /> Kết nối tạm
              gián đoạn. Đánh giá sẽ tự đồng bộ khi kết nối trở lại.
            </p>
          )}
        </>
      )}
    </section>
  );
}
