'use client';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Gift,
  Heart,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Swords,
  X,
} from 'lucide-react';
import { Mascot } from './mascot';
import { PlaceCard, artIcons } from './place-card';
import type { PlaceView } from '@/server/catalog';

type ActivityChoice = {
  id: string;
  name: string;
  description: string;
  category?: { name: string; color: string; slug: string };
};

type Result = {
  activity: { id: string; name: string; description: string } | null;
  places: PlaceView[];
};

type MatchPhase = 'idle' | 'p1' | 'handoff' | 'p2' | 'done';

const GAME_PASTELS = [
  'pastel-rose',
  'pastel-lavender',
  'pastel-mint',
  'pastel-peach',
  'pastel-sky',
  'pastel-lemon',
] as const;

const CHALLENGES = [
  'Thử thách nhỏ: Chụp một tấm ảnh kỷ niệm trong buổi hẹn nhé 📸',
  'Thử thách nhỏ: Người nào thua oẳn tù tì sẽ khao ly nước hôm nay 🥤',
  'Thử thách nhỏ: Kể cho nhau nghe 1 điều làm mình vui nhất tuần này 💌',
  'Thử thách nhỏ: Đặt điện thoại sang một bên 30 phút để nói chuyện thật nhiều 🌸',
  'Thử thách nhỏ: Tặng nhau một lời khen thật lòng ngay khi tới nơi 💕',
];

export function RandomExperience({
  initialMode = 'box',
  areas,
  categories,
}: {
  initialMode?: 'box' | 'trio' | 'match';
  areas: string[];
  categories: { slug: string; name: string }[];
}) {
  const [mode, setMode] = useState<'box' | 'trio' | 'match'>(initialMode);
  const [result, setResult] = useState<Result | null>(null);
  const [challenge, setChallenge] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [area, setArea] = useState('');
  const [budget, setBudget] = useState('');
  const [category, setCategory] = useState('');
  const [recent, setRecent] = useState<string[]>([]);

  const [trio, setTrio] = useState<ActivityChoice[]>([]);
  const [vetoed, setVetoed] = useState<string[]>([]);

  const [matchPhase, setMatchPhase] = useState<MatchPhase>('idle');
  const [deck, setDeck] = useState<ActivityChoice[]>([]);
  const [cardIndex, setCardIndex] = useState(0);
  const [swipeDir, setSwipeDir] = useState<'left' | 'right'>('right');
  const [p1Likes, setP1Likes] = useState<string[]>([]);
  const [p2Likes, setP2Likes] = useState<string[]>([]);

  const reduced = useReducedMotion();

  async function draw(keep = false, forcedActivityId?: string) {
    setBusy(true);
    setError('');
    try {
      const targetId =
        forcedActivityId || (keep ? result?.activity?.id : undefined);
      const res = await fetch(
        '/api/random/' + (targetId ? 'places' : 'activity'),
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            area,
            category,
            ...(budget ? { budget: Number(budget) } : {}),
            recent,
            ...(targetId
              ? {
                  activityId: targetId,
                  exclude: keep ? result?.places.map((p) => p.id) || [] : [],
                }
              : {}),
          }),
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      if (keep && !data.data.places.length) {
        setError(
          'Bạn đã xem hết địa điểm phù hợp của hoạt động này. Thử đổi hoạt động hoặc mở rộng bộ lọc nhé.',
        );
        return;
      }
      setResult(data.data);
      if (!keep) setChallenge(CHALLENGES[recent.length % CHALLENGES.length]);
      if (data.data.activity)
        setRecent((r) => [...r.slice(-9), data.data.activity.id]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Chưa mở được hộp quà');
    } finally {
      setBusy(false);
    }
  }

  async function drawTrio() {
    setBusy(true);
    setError('');
    setResult(null);
    setVetoed([]);
    try {
      const res = await fetch('/api/random/trio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          area,
          category,
          ...(budget ? { budget: Number(budget) } : {}),
          recent,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      const list: ActivityChoice[] = data.data.activities || [];
      if (!list.length) {
        setTrio([]);
        setError(
          'Chưa tìm thấy hoạt động phù hợp bộ lọc. Thử mở rộng khu vực hoặc ngân sách nhé!',
        );
        return;
      }
      setTrio(list);
      if (list.length === 1) {
        await draw(false, list[0].id);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Chưa bốc được thẻ hẹn');
    } finally {
      setBusy(false);
    }
  }

  async function vetoCard(id: string) {
    if (busy || vetoed.includes(id)) return;
    const nextVetoed = [...vetoed, id];
    setVetoed(nextVetoed);
    const remaining = trio.filter((a) => !nextVetoed.includes(a.id));
    if (remaining.length === 1) {
      await draw(false, remaining[0].id);
    }
  }

  async function startMatchDeck() {
    setBusy(true);
    setError('');
    setResult(null);
    setP1Likes([]);
    setP2Likes([]);
    setCardIndex(0);
    try {
      const res = await fetch('/api/random/deck', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          area,
          category,
          ...(budget ? { budget: Number(budget) } : {}),
          recent,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      const list: ActivityChoice[] = data.data.activities || [];
      if (!list.length) {
        setDeck([]);
        setMatchPhase('idle');
        setError(
          'Chưa có hoạt động phù hợp bộ lọc. Thử mở rộng khu vực hoặc ngân sách nhé!',
        );
        return;
      }
      setDeck(list);
      setMatchPhase('p1');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Chưa tải được bộ thẻ hẹn hò');
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (initialMode === 'trio') void Promise.resolve().then(() => drawTrio());
    if (initialMode === 'match') void Promise.resolve().then(() => startMatchDeck());
    // The page key remounts this component when a mode link is opened.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialMode]);

  async function swipeCard(liked: boolean) {
    if (busy) return;
    const current = deck[cardIndex];
    if (!current) return;
    setSwipeDir(liked ? 'right' : 'left');

    if (matchPhase === 'p1') {
      const nextLikes = liked ? [...p1Likes, current.id] : p1Likes;
      setP1Likes(nextLikes);
      if (cardIndex + 1 < deck.length) {
        setCardIndex(cardIndex + 1);
      } else {
        setMatchPhase('handoff');
      }
      return;
    }

    if (matchPhase === 'p2') {
      const nextP2Likes = liked ? [...p2Likes, current.id] : p2Likes;
      setP2Likes(nextP2Likes);
      if (cardIndex + 1 < deck.length) {
        setCardIndex(cardIndex + 1);
      } else {
        setMatchPhase('done');
        const matchedList = deck.filter(
          (a) => p1Likes.includes(a.id) && nextP2Likes.includes(a.id),
        );
        if (matchedList.length > 0) {
          await draw(false, matchedList[0].id);
        }
      }
    }
  }

  function switchMode(next: 'box' | 'trio' | 'match') {
    if (next === mode) return;
    setMode(next);
    setError('');
    setResult(null);
    setTrio([]);
    setVetoed([]);
    setMatchPhase('idle');
    setDeck([]);
    setCardIndex(0);
    setP1Likes([]);
    setP2Likes([]);
  }

  const remainingTrio = trio.filter((a) => !vetoed.includes(a.id));
  const turnLabel =
    trio.length === 3 && remainingTrio.length === 3
      ? 'Lượt Người 1 💖 — Chọn 1 kèo muốn gạch bỏ'
      : remainingTrio.length === 2
        ? 'Lượt Người 2 🎀 — Gạch thêm 1 kèo để chốt!'
        : remainingTrio.length === 1
          ? 'Chốt kèo hôm nay rồi! 🎉'
          : '';

  const matchedActivities = deck.filter(
    (a) => p1Likes.includes(a.id) && p2Likes.includes(a.id),
  );
  const anyLikedIds = Array.from(new Set([...p1Likes, ...p2Likes]));
  const currentCard = deck[cardIndex];
  const CurrentCardIcon =
    artIcons[currentCard?.category?.slug as keyof typeof artIcons] || Heart;

  return (
    <>
      <div className="panel random-stage">
        <div
          className="mode-switch"
          role="tablist"
          aria-label="Chế độ Bồ ơi, đi đâu?"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'box'}
            className={'mode-tab ' + (mode === 'box' ? 'active' : '')}
            onClick={() => switchMode('box')}
          >
            <Gift size={16} />
            Bốc đại một chỗ
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'trio'}
            className={'mode-tab ' + (mode === 'trio' ? 'active' : '')}
            onClick={() => switchMode('trio')}
          >
            <Swords size={16} />
            Bốc 3 chọn 1
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'match'}
            className={'mode-tab ' + (mode === 'match' ? 'active' : '')}
            onClick={() => switchMode('match')}
          >
            <Heart size={16} fill={mode === 'match' ? 'currentColor' : 'none'} />
            Vuốt để chốt
          </button>
        </div>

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
            Ngân sách / 1 người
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

        {mode === 'box' && (
          <>
            <motion.div
              className="gift-box-stage"
              animate={
                busy && !reduced
                  ? { rotate: [0, -4, 4, -4, 0], scale: [1, 1.03, 1] }
                  : { rotate: 0, scale: 1 }
              }
              transition={{ repeat: busy ? Infinity : 0, duration: 0.45 }}
            >
              <Mascot small />
              <div
                className={
                  'gift-lid-badge ' + (result?.activity ? 'is-open' : '')
                }
              >
                <Gift size={18} />
                {busy
                  ? 'Đang lắc hộp quà…'
                  : result?.activity
                    ? 'Hộp quà đã mở!'
                    : 'Sẵn sàng mở hộp'}
              </div>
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
                    : 'Bồ ơi, đi đâu?'}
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
          </>
        )}

        {mode === 'trio' && (
          <div className="trio-stage">
            <h2>
              {trio.length ? turnLabel : 'Bốc 3 kèo, mỗi đứa gạch 1 cho lẹ!'}
            </h2>
            <p>
              {trio.length
                ? 'Thảo luận nhẹ rồi bấm gạch bỏ kèo không ưng, thẻ cuối cùng là kèo chốt.'
                : 'Hết cảnh "đi đâu cũng được" — bốc 3 hoạt động phù hợp để cùng nhau loại trừ.'}
            </p>

            {trio.length > 0 && (
              <div className="trio-grid">
                {trio.map((item, idx) => {
                  const isVetoed = vetoed.includes(item.id);
                  const isWinner = !isVetoed && remainingTrio.length === 1;
                  const pastel = GAME_PASTELS[idx % GAME_PASTELS.length];
                  return (
                    <div
                      key={item.id}
                      className={
                        'trio-card ' +
                        pastel +
                        (isVetoed ? ' is-vetoed' : '') +
                        (isWinner ? ' is-winner' : '')
                      }
                    >
                      <span className="eyebrow">
                        {item.category?.name || 'Hoạt động'}
                      </span>
                      <h3>{item.name}</h3>
                      <p>{item.description}</p>
                      {!isVetoed && remainingTrio.length > 1 && (
                        <button
                          type="button"
                          className="button button-outline trio-veto-btn"
                          disabled={busy}
                          onClick={() => vetoCard(item.id)}
                        >
                          <X size={15} />
                          Gạch bỏ
                        </button>
                      )}
                      {isVetoed && (
                        <span className="trio-stamp">Đã gạch bỏ</span>
                      )}
                      {isWinner && (
                        <span className="trio-stamp winner">
                          <Heart size={13} fill="currentColor" /> Chốt kèo này!
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <div className="button-row">
              <button
                type="button"
                className="button button-primary"
                disabled={busy}
                onClick={drawTrio}
              >
                {trio.length ? <RotateCcw size={18} /> : <Swords size={18} />}
                {busy
                  ? 'Đang bốc kèo…'
                  : trio.length
                    ? 'Bốc 3 kèo mới'
                    : 'Bốc 3 kèo bí mật'}
              </button>
              {result?.activity && (
                <button
                  type="button"
                  className="button button-outline"
                  disabled={busy}
                  onClick={() => draw(true)}
                >
                  <RefreshCw size={17} />
                  Đổi địa điểm
                </button>
              )}
            </div>
          </div>
        )}

        {mode === 'match' && (
          <div className="match-stage">
            {matchPhase === 'idle' && (
              <>
                <Mascot small />
                <h2>Tâm đầu ý hợp — Quẹt ❤️ hoặc ✖️</h2>
                <p>
                  Lần lượt từng người lướt qua {5} thẻ hoạt động bí mật.
                  <br />
                  Những kèo cả hai cùng thả tim sẽ ghép đôi thành buổi hẹn hôm
                  nay!
                </p>
                <div className="button-row">
                  <button
                    type="button"
                    className="button button-primary"
                    disabled={busy}
                    onClick={startMatchDeck}
                  >
                    <Heart size={19} fill="currentColor" />
                    {busy ? 'Đang chia thẻ…' : 'Bắt đầu thả tim'}
                  </button>
                </div>
              </>
            )}

            {(matchPhase === 'p1' || matchPhase === 'p2') && currentCard && (
              <div className="swipe-arena">
                <div className="swipe-header">
                  <span className="pill">
                    {matchPhase === 'p1'
                      ? 'Lượt Người 1 💖 (Giữ bí mật nhé!)'
                      : 'Lượt Người 2 🎀 (Đừng hỏi Người 1 nha!)'}
                  </span>
                  <span className="swipe-counter">
                    Thẻ {cardIndex + 1} / {deck.length}
                  </span>
                </div>

                <div className="swipe-progress" aria-hidden="true">
                  <span
                    style={{
                      width: `${((cardIndex + 1) / deck.length) * 100}%`,
                    }}
                  />
                </div>

                <div className="swipe-deck">
                  {cardIndex + 1 < deck.length && (
                    <div
                      className={
                        'swipe-card-back ' +
                        GAME_PASTELS[(cardIndex + 1) % GAME_PASTELS.length]
                      }
                      aria-hidden="true"
                    />
                  )}
                  <AnimatePresence mode="wait" custom={swipeDir}>
                    <motion.div
                      key={`${matchPhase}-${currentCard.id}`}
                      custom={swipeDir}
                      className={
                        'swipe-card ' +
                        GAME_PASTELS[cardIndex % GAME_PASTELS.length]
                      }
                      drag={reduced ? false : 'x'}
                      dragConstraints={{ left: 0, right: 0 }}
                      dragElastic={0.45}
                      onDragEnd={(_, info) => {
                        if (info.offset.x > 80) void swipeCard(true);
                        else if (info.offset.x < -80) void swipeCard(false);
                      }}
                      variants={{
                        enter: { opacity: 0, scale: 0.94, y: 12 },
                        center: {
                          opacity: 1,
                          scale: 1,
                          y: 0,
                          x: 0,
                          rotate: 0,
                        },
                        exit: (dir: 'left' | 'right') => ({
                          x: dir === 'right' ? 220 : -220,
                          rotate: dir === 'right' ? 14 : -14,
                          opacity: 0,
                          transition: { duration: 0.2 },
                        }),
                      }}
                      initial={reduced ? false : 'enter'}
                      animate="center"
                      exit={reduced ? undefined : 'exit'}
                      transition={{ duration: 0.22 }}
                    >
                      <div className="swipe-card-icon">
                        <CurrentCardIcon size={40} strokeWidth={1.8} />
                      </div>
                      <span className="eyebrow">
                        {currentCard.category?.name || 'Hoạt động'}
                      </span>
                      <h3>{currentCard.name}</h3>
                      <p>{currentCard.description}</p>
                      <small className="swipe-hint">
                        Kéo thẻ sang trái/phải hoặc bấm nút bên dưới
                      </small>
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="swipe-actions">
                  <button
                    type="button"
                    className="swipe-btn swipe-nope"
                    aria-label="Bỏ qua hoạt động này"
                    disabled={busy}
                    onClick={() => void swipeCard(false)}
                  >
                    <X size={28} strokeWidth={2.8} />
                  </button>
                  <button
                    type="button"
                    className="swipe-btn swipe-like"
                    aria-label="Thả tim hoạt động này"
                    disabled={busy}
                    onClick={() => void swipeCard(true)}
                  >
                    <Heart size={28} fill="currentColor" />
                  </button>
                </div>
              </div>
            )}

            {matchPhase === 'handoff' && (
              <div className="handoff-box">
                <Mascot small />
                <h2>Người 1 đã chọn xong rồi! 🤫</h2>
                <p>
                  Đưa điện thoại cho <strong>Người 2</strong> nhé — tụi mình đã
                  giấu kín lựa chọn của Người 1 rồi!
                </p>
                <div className="button-row">
                  <button
                    type="button"
                    className="button button-primary"
                    onClick={() => {
                      setCardIndex(0);
                      setMatchPhase('p2');
                    }}
                  >
                    <Heart size={18} fill="currentColor" />
                    Người 2 sẵn sàng thả tim!
                  </button>
                </div>
              </div>
            )}

            {matchPhase === 'done' && (
              <div className="match-done">
                {matchedActivities.length > 0 ? (
                  <>
                    <h2>
                      Tâm đầu ý hợp! Trùng {matchedActivities.length} kèo 💖
                    </h2>
                    <p>
                      Cả hai bên đều thả tim cho{' '}
                      {matchedActivities.length > 1
                        ? 'những hoạt động bên dưới — bấm vào một kèo để xem địa điểm gợi ý:'
                        : 'hoạt động bên dưới! Địa điểm gợi ý đã sẵn sàng ở phía dưới.'}
                    </p>
                    <div className="match-list">
                      {matchedActivities.map((m) => {
                        const selected = result?.activity?.id === m.id;
                        const deckIdx = deck.findIndex((d) => d.id === m.id);
                        const pastel =
                          GAME_PASTELS[
                            (deckIdx >= 0 ? deckIdx : 0) % GAME_PASTELS.length
                          ];
                        return (
                          <button
                            key={m.id}
                            type="button"
                            className={
                              'match-item ' +
                              pastel +
                              (selected ? ' active' : '')
                            }
                            disabled={busy}
                            onClick={() => void draw(false, m.id)}
                          >
                            <div className="match-item-head">
                              <span className="eyebrow">
                                {m.category?.name || 'Hoạt động'}
                              </span>
                              <span className="match-badge">
                                <Heart size={12} fill="currentColor" />
                                {selected ? 'Đang xem địa điểm' : 'Xem địa điểm'}
                              </span>
                            </div>
                            <h3>{m.name}</h3>
                            <p>{m.description}</p>
                          </button>
                        );
                      })}
                    </div>
                  </>
                ) : (
                  <>
                    <h2>Ôi chưa trùng kèo nào rồi 😅</h2>
                    <p>
                      Cả hai có gu hơi khác nhau một xíu ở lượt thẻ vừa rồi.
                    </p>
                  </>
                )}

                <div className="button-row">
                  <button
                    type="button"
                    className="button button-primary"
                    disabled={busy}
                    onClick={startMatchDeck}
                  >
                    <RotateCcw size={18} />
                    Chơi lại bộ thẻ mới
                  </button>
                  {matchedActivities.length === 0 && anyLikedIds.length > 0 && (
                    <button
                      type="button"
                      className="button button-outline"
                      disabled={busy}
                      onClick={() =>
                        void draw(
                          false,
                          anyLikedIds[
                            Math.floor(anyLikedIds.length / 2)
                          ],
                        )
                      }
                    >
                      <Sparkles size={17} />
                      Chọn đại 1 kèo đã thả tim
                    </button>
                  )}
                  {result?.activity && (
                    <button
                      type="button"
                      className="button button-outline"
                      disabled={busy}
                      onClick={() => draw(true)}
                    >
                      <RefreshCw size={17} />
                      Đổi địa điểm
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        <div role="status" aria-live="polite">
          {error && <p className="feedback">{error}</p>}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {result && (
          <motion.section
            key={result.activity?.id || 'empty-result'}
            className="random-result"
            aria-live="polite"
            initial={reduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <h2>
              <Sparkles size={24} style={{ display: 'inline', marginRight: 8 }} />
              {result.activity?.name || 'Chiếc hộp chưa có lựa chọn phù hợp'}
            </h2>
            <p>
              {result.activity?.description ||
                'Thử đổi bộ lọc để tụi mình tìm thêm nhé.'}
            </p>
            {result.activity && challenge && (
              <div className="challenge-pill">{challenge}</div>
            )}
            <div className="place-grid">
              {result.places.map((p, idx) => (
                <PlaceCard
                  place={p}
                  key={p.id}
                  accentClass={GAME_PASTELS[idx % GAME_PASTELS.length]}
                />
              ))}
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}
