'use client';
import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { Heart, Send, Star } from 'lucide-react';
import { useAppSession } from './session-context';
import type { ReviewSnapshot, ReviewItem } from '@/features/reviews/schema';

const RATING_LABELS: Record<number, string> = {
  1: 'Chưa ưng',
  2: 'Hơi tiếc',
  3: 'Tạm ổn',
  4: 'Dễ thương',
  5: 'Rất thích!',
};

export function PlaceReviews({ placeId }: { placeId: string }) {
  const { user } = useAppSession();
  const [snapshot, setSnapshot] = useState<ReviewSnapshot | null>(null);
  const [mine, setMine] = useState<ReviewItem | null>(null);
  const [liked, setLiked] = useState<string[]>([]);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [content, setContent] = useState('');
  const [busy, setBusy] = useState(false);
  const pendingHearts = useRef(new Set<string>());
  const [heartCounts, setHeartCounts] = useState<Record<string, number>>({});
  const [message, setMessage] = useState('');
  const [connected, setConnected] = useState(false);
  const [retry, setRetry] = useState(0);
  const endpoint = '/api/places/' + placeId + '/reviews';

  useEffect(() => {
    let active = true;
    let refreshing = false;
    let live = false;
    const refresh = async () => {
      if (refreshing) return;
      refreshing = true;
      try {
        const response = await fetch(endpoint, { cache: 'no-store' });
        const json = await response.json();
        if (!response.ok) throw new Error(json.error);
        if (!active) return;
        setSnapshot((prev) =>
          !prev || json.data.snapshot.revision >= prev.revision
            ? json.data.snapshot
            : prev,
        );
        setMine(json.data.mine);
        setLiked(prev => [...new Set([
          ...json.data.likedIds.filter((id: string) => !pendingHearts.current.has(id)),
          ...prev.filter(id => pendingHearts.current.has(id)),
        ])]);
      } catch {
        if (active)
          setMessage('Chưa tải được đánh giá. Đang thử kết nối lại.');
      } finally { refreshing = false; }
    };
    void refresh();
    let stream: EventSource;
    const connect = () => {
    stream = new EventSource(endpoint + '/stream');
    stream.addEventListener('reviews', (event) => {
      if (!active) return;
      const next = JSON.parse((event as MessageEvent).data) as ReviewSnapshot;
      setSnapshot((prev) =>
        !prev || next.revision > prev.revision ? next : prev,
      );
      setConnected(true);
      live = true;
    });
    stream.onerror = () => { live = false; setConnected(false); };
    stream.addEventListener('unavailable', () => {
      setConnected(false);
      live = false;
    });
    };
    if (!document.hidden) connect();
    const onVisibility = () => {
      stream?.close();
      live = false;
      setConnected(false);
      if (!document.hidden) { connect(); void refresh(); }
    };
    document.addEventListener('visibilitychange', onVisibility);
    const timer = setInterval(() => {
      if (!document.hidden && !live) void refresh();
    }, 15000);
    const onFocus = () => { void refresh(); };
    window.addEventListener('focus', onFocus);
    return () => {
      active = false;
      window.removeEventListener('focus', onFocus);
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
      stream?.close();
    };
  }, [endpoint, user, retry]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorName: (user?.name || user?.username || 'Thành viên').slice(
            0,
            40,
          ),
          rating,
          content,
          consent: true,
        }),
      });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error);
      setMine(json.data.review);
      setSnapshot(json.data.snapshot);
      setContent('');
      setMessage('Đã lưu đánh giá của bạn ♡');
    } catch (e) {
      setMessage(
        e instanceof Error ? e.message : 'Không thể gửi đánh giá',
      );
    } finally {
      setBusy(false);
    }
  }

  async function heart(id: string) {
    if (pendingHearts.current.has(id)) return;
    pendingHearts.current.add(id);
    const wasLiked = liked.includes(id);
    const count = snapshot?.items.find(r => r.id === id)?._count?.likes || 0;
    setLiked(prev => wasLiked ? prev.filter(x => x !== id) : [...prev, id]);
    setHeartCounts(prev => ({ ...prev, [id]: Math.max(0, count + (wasLiked ? -1 : 1)) }));
    setMessage('');
    try {
      const response = await fetch('/api/reviews/' + id + '/like', {
        method: wasLiked ? 'DELETE' : 'PUT',
      });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error);
      setSnapshot(prev => !prev || json.data.snapshot.revision >= prev.revision ? json.data.snapshot : prev);
      setLiked((prev) =>
        json.data.liked
          ? [...new Set([...prev, id])]
          : prev.filter((x) => x !== id),
      );
    } catch (e) {
      setLiked(prev => wasLiked ? [...new Set([...prev, id])] : prev.filter(x => x !== id));
      setMessage(e instanceof Error ? e.message : 'Không thể thả tim');
    } finally {
      pendingHearts.current.delete(id);
      setHeartCounts(prev => { const next = {...prev}; delete next[id]; return next; });
    }
  }

  const activeStars = hoverRating ?? rating;

  return (
    <section className="place-reviews" aria-label="Đánh giá địa điểm">
      <div className="reviews-compact-head">
        <div>
          <h2>Trải nghiệm của mọi người</h2>
          <div className="reviews-summary-line">
            {snapshot ? (
              snapshot.total ? (
                <>
                  <span className="avg-star-pill">
                    <Star size={14} fill="currentColor" />
                    <strong>{snapshot.average?.toFixed(1)}</strong>
                  </span>
                  <span>{snapshot.total} đánh giá</span>
                </>
              ) : (
                <span>Chưa có đánh giá. Hãy chia sẻ cảm nhận đầu tiên!</span>
              )
            ) : (
              <span>Đang tải đánh giá…</span>
            )}
          </div>
        </div>
        <span
          className={'live-pill ' + (connected ? 'is-live' : '')}
          title={
            connected
              ? 'Đang cập nhật trực tiếp'
              : 'Đang kết nối cập nhật trực tiếp'
          }
        >
          <i aria-hidden="true" />
          {connected ? 'Trực tiếp' : 'Đang kết nối'}
        </span>
      </div>

      {!connected && (
        <button type="button" className="text-link" onClick={() => setRetry(n => n + 1)}>
          Kết nối lại đánh giá
        </button>
      )}
      {!snapshot && <div aria-hidden="true" className="panel" style={{ minHeight: 100, background: '#fce5ef' }} />}
      {!user ? (
        <div className="review-login-prompt">
          <span>
            <Link href="/login" className="text-link">
              Đăng nhập
            </Link>{' '}
            để chấm sao và thả tim bình luận nhé.
          </span>
        </div>
      ) : mine ? (
        <div className="review-done-note">
          ✓ Bạn đã đánh giá địa điểm này ({mine.rating}/5 sao). Mỗi tài khoản có
          một đánh giá.
        </div>
      ) : (
        <form onSubmit={submit} className="review-composer">
          <div className="star-picker-row">
            <fieldset
              className="star-picker"
              onMouseLeave={() => setHoverRating(null)}
            >
              <legend className="sr-only">Chấm sao</legend>
              {[1, 2, 3, 4, 5].map((n) => {
                const filled = n <= activeStars;
                return (
                  <label
                    key={n}
                    className={'star-btn ' + (filled ? 'is-filled' : '')}
                    onMouseEnter={() => setHoverRating(n)}
                  >
                    <input
                      type="radio"
                      name="rating"
                      value={n}
                      checked={rating === n}
                      onChange={() => setRating(n)}
                      aria-label={`${n} sao`}
                    />
                    <Star
                      size={22}
                      fill={filled ? 'currentColor' : 'none'}
                      strokeWidth={2.2}
                    />
                  </label>
                );
              })}
            </fieldset>
            <span className="star-mood-badge">
              {activeStars} sao · {RATING_LABELS[activeStars]}
            </span>
          </div>

          <label className="review-textarea-wrap">
            <span className="sr-only">Bình luận</span>
            <textarea
              required
              minLength={10}
              maxLength={2000}
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Không gian, đồ uống, góc ngồi thế nào? Kể ngắn gọn cho mọi người biết với (từ 10 ký tự)…"
            />
          </label>

          <div className="review-composer-foot">
            <small>
              Hiển thị với tên{' '}
              <strong>{user.name || user.username || 'Thành viên'}</strong> ·{' '}
              {content.length}/2000
            </small>
            <button
              className="button button-primary review-submit-btn"
              disabled={busy}
            >
              <Send size={15} />
              {busy ? 'Đang gửi…' : 'Gửi đánh giá'}
            </button>
          </div>
        </form>
      )}

      {message && (
        <p role="status" className="feedback" style={{ marginTop: 10 }}>
          {message}
        </p>
      )}

      {snapshot && snapshot.items.length > 0 && (
        <div className="review-entries">
          {snapshot.items.map((review) => {
            const isLiked = liked.includes(review.id);
            const initial = (review.authorName || '?').trim().charAt(0).toUpperCase();
            return (
              <article className="review-entry-card" key={review.id}>
                <div className="review-entry-head">
                  <div className="review-entry-user">
                    <span className="review-entry-avatar" aria-hidden="true">
                      {initial}
                    </span>
                    <div>
                      <strong>{review.authorName}</strong>
                      <time dateTime={review.createdAt}>
                        {new Date(review.createdAt).toLocaleDateString(
                          'vi-VN',
                          { timeZone: 'Asia/Ho_Chi_Minh' },
                        )}
                      </time>
                    </div>
                  </div>
                  <div
                    className="review-entry-stars"
                    aria-label={review.rating + ' trên 5 sao'}
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        size={14}
                        fill={n <= review.rating ? 'currentColor' : 'none'}
                        strokeWidth={2.2}
                      />
                    ))}
                  </div>
                </div>

                <p className="review-entry-body">{review.content}</p>

                <div className="review-entry-foot">
                  <button
                    type="button"
                    className={'review-heart-btn ' + (isLiked ? 'is-liked' : '')}
                    disabled={!user || heartCounts[review.id] !== undefined}
                    aria-pressed={isLiked}
                    aria-label={'Thả tim đánh giá của ' + review.authorName}
                    onClick={() => heart(review.id)}
                  >
                    <Heart
                      size={14}
                      fill={isLiked ? 'currentColor' : 'none'}
                    />
                    <span>{heartCounts[review.id] ?? review._count?.likes ?? 0}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {snapshot && snapshot.total > snapshot.items.length && (
        <p className="review-more-note">
          Đang hiển thị {snapshot.items.length} / {snapshot.total} đánh giá mới
          nhất.
        </p>
      )}
    </section>
  );
}
