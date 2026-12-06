'use client';
import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Gift, RefreshCw, Sparkles } from 'lucide-react';
import { Mascot } from './mascot';
import { PlaceCard } from './place-card';
import type { PlaceView } from '@/server/catalog';
type Result = {
  activity: { id: string; name: string; description: string } | null;
  places: PlaceView[];
};
export function RandomExperience({
  areas,
  categories,
}: {
  areas: string[];
  categories: { slug: string; name: string }[];
}) {
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [area, setArea] = useState('');
  const [budget, setBudget] = useState('');
  const [category, setCategory] = useState('');
  const [recent, setRecent] = useState<string[]>([]);
  const reduced = useReducedMotion();
  async function draw(keep = false) {
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/random/' + (keep ? 'places' : 'activity'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          area,
          category,
          ...(budget ? { budget: Number(budget) } : {}),
          recent,
          ...(keep && result?.activity
            ? {
                activityId: result.activity.id,
                exclude: result.places.map((p) => p.id),
              }
            : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      if (keep && !data.data.places.length) {
        setError(
          'Bạn đã xem hết địa điểm phù hợp của hoạt động này. Thử đổi hoạt động hoặc mở rộng bộ lọc nhé.',
        );
        return;
      }
      setResult(data.data);
      if (data.data.activity)
        setRecent((r) => [...r.slice(-9), data.data.activity.id]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Chưa mở được hộp quà');
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div className="panel random-stage">
        <div className="filter-form">
          <label className="field">
            Khu vực
            <select value={area} onChange={(e) => setArea(e.target.value)}>
              <option value="">Khắp Sài Gòn</option>
              {areas.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </label>
          <label className="field">
            Ngân sách hai người
            <select value={budget} onChange={(e) => setBudget(e.target.value)}>
              <option value="">Chưa giới hạn</option>
              <option value="200000">Đến 200.000đ</option>
              <option value="500000">Đến 500.000đ</option>
              <option value="1000000">Đến 1.000.000đ</option>
            </select>
          </label>
          <label className="field">
            Nhóm hoạt động
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">Bất ngờ cho mình</option>
              {categories.map((c) => (
                <option value={c.slug} key={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <motion.div
          animate={
            busy && !reduced ? { rotate: [0, -3, 3, -3, 0] } : { rotate: 0 }
          }
          transition={{ repeat: busy ? Infinity : 0, duration: 0.5 }}
        >
          <Mascot small />
        </motion.div>
        <h2>
          {busy
            ? 'Tụi mình đang chọn một điều thật hay…'
            : 'Một chiếc hộp, vô vàn cuộc hẹn.'}
        </h2>
        <p>
          Chọn hoạt động trước, tìm địa điểm sau.
          <br />
          Mỗi trải nghiệm đều có cơ hội được chọn.
        </p>
        <div className="button-row">
          <button
            className="button button-primary"
            disabled={busy}
            onClick={() => draw()}
          >
            <Gift size={20} />
            {busy
              ? 'Đang mở hộp…'
              : result
                ? 'Đổi hoạt động'
                : 'Mở hộp tình yêu'}
          </button>
          {result?.activity && (
            <button
              className="button button-outline"
              disabled={busy}
              onClick={() => draw(true)}
            >
              <RefreshCw size={17} />
              Đổi địa điểm
            </button>
          )}
        </div>
        <div role="status" aria-live="polite">
          {error && <p className="feedback">{error}</p>}
        </div>
      </div>
      {result && (
        <section className="random-result" aria-live="polite">
          <h2>
            <Sparkles size={24} style={{ display: 'inline', marginRight: 8 }} />
            {result.activity?.name || 'Chiếc hộp chưa có lựa chọn phù hợp'}
          </h2>
          <p>
            {result.activity?.description ||
              'Thử đổi bộ lọc để tụi mình tìm thêm nhé.'}
          </p>
          <div className="place-grid">
            {result.places.map((p) => (
              <PlaceCard place={p} key={p.id} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
