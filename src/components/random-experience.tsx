'use client';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { PlaceDetails } from './place-details';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Gift,
  Heart,
  SlidersHorizontal,
  ChevronDown,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Swords,
  X,
} from 'lucide-react';
import { Mascot } from './mascot';
import { PlaceCard, artIcons } from './place-card';
import { loadPlaces, filterPlaces, type PlaceView } from '@/lib/static-catalog';
import { gameOptions, venueKey, type ActivityChoice } from '@/lib/game-options';

function shuffle<T>(items: T[]) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

const PAGE_SIZE = 12;

type Result = {
  activity: ActivityChoice;
  challenge: string;
  start: number;
  end: number;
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
  const [area, setArea] = useState('');
  const [budget, setBudget] = useState('');
  const [category, setCategory] = useState('');
  const [preferMore, setPreferMore] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const summary = [
    area,
    budget && '≤ ' + Number(budget) / 1000 + 'k/người',
    categories.find((c) => c.slug === category)?.name,
    !preferMore && 'Mọi kèo',
  ]
    .filter(Boolean)
    .join(' · ');
  const mode = initialMode;
  function switchMode(next: typeof mode) {
    if (next === mode) return;
    setFiltersOpen(false);
    const url = new URL(window.location.href);
    url.searchParams.set('mode', next);
    window.history.replaceState(null, '', url);
  }
  return (
    <GameRound
      key={JSON.stringify([mode, area, budget, category, preferMore])}
      preferMore={preferMore}
      mode={mode}
      area={area}
      budget={budget}
      category={category}
    >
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
          Bốc đại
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

      <div className="game-filters">
        <button
          className="game-filter-toggle"
          type="button"
          aria-expanded={filtersOpen}
          aria-controls="game-options"
          onClick={() => setFiltersOpen(!filtersOpen)}
        >
          <SlidersHorizontal size={16} />
          <span>Bộ lọc{summary ? ' · ' + summary : ''}</span>
          <ChevronDown size={16} />
        </button>
        <div id="game-options" hidden={!filtersOpen}>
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
              <select
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
              >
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
          <label className="game-preference">
            <input
              type="checkbox"
              checked={preferMore}
              onChange={(event) => setPreferMore(event.target.checked)}
            />
            Ưu tiên kèo có nhiều địa điểm
          </label>
          <div className="game-filter-actions">
            {summary && (
              <button
                type="button"
                className="game-text-action"
                onClick={() => {
                  setArea('');
                  setBudget('');
                  setCategory('');
                  setPreferMore(true);
                }}
              >
                Đặt lại
              </button>
            )}
            <button
              type="button"
              className="game-text-action"
              onClick={() => setFiltersOpen(false)}
            >
              Xong
            </button>
          </div>
        </div>
      </div>
    </GameRound>
  );
}

// Each set of filters owns its deck, votes and outstanding catalog requests.
function GameRound({
  preferMore,
  mode,
  area,
  budget,
  category,
  children,
}: {
  mode: 'box' | 'trio' | 'match';
  preferMore: boolean;
  area: string;
  budget: string;
  category: string;
  children: React.ReactNode;
}) {
  const [result, setResult] = useState<Result | null>(null);
  const [preview, setPreview] = useState<PlaceView | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  function openPreview(place: PlaceView) {
    window.history.pushState(
      { gamePlace: place.slug },
      '',
      window.location.href,
    );
    setPreview(place);
  }

  useEffect(() => {
    function restore(event: PopStateEvent) {
      setPreview(
        result?.places.find((p) => p.slug === event.state?.gamePlace) ?? null,
      );
    }
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, [result]);

  useEffect(() => {
    const modal = dialog.current;
    if (!modal || !preview) return;
    modal.showModal();
    modal.scrollTop = 0;
    return () => modal.close();
  }, [preview]);
  const savedMatches = useRef(new Map<string, Result>());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [recent, setRecent] = useState<string[]>([]);

  function showMore(append: boolean) {
    if (!result) return;
    if (result.end === result.places.length) {
      return;
    }
    setError('');
    setResult({
      ...result,
      start: append ? result.start : result.end,
      end: Math.min(result.places.length, result.end + PAGE_SIZE),
    });
  }
  const [transitioning, setTransitioning] = useState(false);

  const [trio, setTrio] = useState<ActivityChoice[]>([]);
  const [vetoed, setVetoed] = useState<string[]>([]);

  const [matchPhase, setMatchPhase] = useState<MatchPhase>('idle');
  const [deck, setDeck] = useState<ActivityChoice[]>([]);
  const [cardIndex, setCardIndex] = useState(0);
  const [swipeDir, setSwipeDir] = useState<'left' | 'right'>('right');
  const [p1Likes, setP1Likes] = useState<string[]>([]);
  const [p2Likes, setP2Likes] = useState<string[]>([]);

  const reduced = useReducedMotion();

  async function pool() {
    const places = filterPlaces(await loadPlaces(), {
      area,
      category,
      budget: budget ? Number(budget) : undefined,
    });
    const previous = mode === 'trio' ? trio : deck;
    const priority = (id: string) => {
      if (mode !== 'box') return Number(previous.some((a) => a.id === id));
      if (id === result?.activity?.id) return 2;
      return Number(recent.includes(id));
    };
    // Break ties randomly, including all activities with a full first page.
    // New activities still take precedence when replaying with narrow filters.
    const size = (a: ActivityChoice) =>
      preferMore ? Math.min(a.placeCount, PAGE_SIZE) : 0;
    return shuffle(gameOptions(places, category)).sort(
      (a, b) => priority(a.id) - priority(b.id) || size(b) - size(a),
    );
  }

  function selectActivity(activity: ActivityChoice) {
    setError('');
    if (mode === 'match') {
      if (result) savedMatches.current.set(result.activity.id, result);
      const saved = savedMatches.current.get(activity.id);
      if (saved) {
        setResult(saved);
        return;
      }
    }
    const displayed = new Set(
      result?.places.slice(result.start, result.end).map(venueKey),
    );
    const selected = shuffle([...activity.venues])
      .sort(
        (a, b) =>
          Number(displayed.has(venueKey(a))) -
          Number(displayed.has(venueKey(b))),
      )
      .map((p) => ({
        ...p,
        activities: [...p.activities].sort(
          (a, b) =>
            Number(b.activity.id === activity.id) -
            Number(a.activity.id === activity.id),
        ),
      }));
    setResult({
      activity,
      challenge: shuffle([...CHALLENGES])[0],
      places: selected,
      start: 0,
      end: Math.min(PAGE_SIZE, selected.length),
    });
  }

  async function draw() {
    setBusy(true);
    setError('');
    try {
      const choices = await pool();
      const activity = choices[0];
      if (!activity)
        throw Error('Chưa có hoạt động phù hợp. Thử mở rộng bộ lọc nhé!');
      if (result && choices.length === 1) {
        setError('Chỉ có một hoạt động phù hợp. Thử mở rộng bộ lọc nhé!');
        return;
      }
      selectActivity(activity);
      setRecent((r) =>
        r.length >= choices.length ? [activity.id] : [...r, activity.id],
      );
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
      const list = shuffle((await pool()).slice(0, 3));
      if (!list.length) {
        setTrio([]);
        setError(
          'Chưa tìm thấy hoạt động phù hợp bộ lọc. Thử mở rộng khu vực hoặc ngân sách nhé!',
        );
        return;
      }
      setTrio(list);
      if (list.length === 1) {
        selectActivity(list[0]);
      }
    } catch (e) {
      setTrio([]);
      setError(e instanceof Error ? e.message : 'Chưa bốc được thẻ hẹn');
    } finally {
      setBusy(false);
    }
  }

  function vetoCard(id: string) {
    if (busy || vetoed.includes(id)) return;
    const nextVetoed = [...vetoed, id];
    setVetoed(nextVetoed);
    const remaining = trio.filter((a) => !nextVetoed.includes(a.id));
    if (remaining.length === 1) {
      selectActivity(remaining[0]);
    }
  }

  async function startMatchDeck() {
    setBusy(true);
    setError('');
    setResult(null);
    savedMatches.current.clear();
    setTransitioning(false);
    setP1Likes([]);
    setP2Likes([]);
    setCardIndex(0);
    try {
      const list = shuffle((await pool()).slice(0, 10));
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
      setMatchPhase('idle');
      setDeck([]);
      setError(e instanceof Error ? e.message : 'Chưa tải được bộ thẻ hẹn hò');
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (mode === 'trio') void Promise.resolve().then(() => drawTrio());
    if (mode === 'match') void Promise.resolve().then(() => startMatchDeck());
    // The round remounts whenever the mode or filters change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  function swipeCard(liked: boolean) {
    if (busy || transitioning) return;
    const current = deck[cardIndex];
    if (!current) return;
    if (!reduced && cardIndex + 1 < deck.length) setTransitioning(true);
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
        const matchedList = matches(nextP2Likes);
        if (matchedList.length > 0) {
          selectActivity(matchedList[0]);
        }
      }
    }
  }

  const remainingTrio = trio.filter((a) => !vetoed.includes(a.id));
  const turnLabel =
    trio.length === 2
      ? 'Cùng bỏ một kèo'
      : vetoed.length
        ? 'Người 2 bỏ một kèo'
        : 'Người 1 bỏ một kèo';
  function matches(second: string[]) {
    const mutual = deck.filter(
      (a) => p1Likes.includes(a.id) && second.includes(a.id),
    );
    return preferMore
      ? mutual.sort((a, b) => b.placeCount - a.placeCount)
      : mutual;
  }
  const matchedActivities = matches(p2Likes);
  const anyLikedIds = Array.from(new Set([...p1Likes, ...p2Likes]));
  const otherLikes = deck.filter(
    (a) => anyLikedIds.includes(a.id) && a.id !== result?.activity.id,
  );
  const currentCard = deck[cardIndex];
  const CurrentCardIcon =
    artIcons[currentCard?.category?.slug as keyof typeof artIcons] || Heart;

  return (
    <>
      <div className="panel random-stage">
        {children}
        {mode === 'box' && (
          <>
            {!result && (
              <>
                <div className="gift-box-stage">
                  <Mascot small />
                </div>
                <h2>Để tụi mình chọn giùm!</h2>
                <p>Bốc một chỗ, xem thêm các quán cùng hoạt động.</p>
              </>
            )}
            <div className="button-row">
              <button
                className="button button-primary"
                disabled={busy}
                onClick={() => draw()}
              >
                <Gift size={20} />
                {busy ? 'Đang mở hộp…' : result ? 'Đổi hoạt động' : 'Bốc ngay'}
              </button>
              {result && result.end < result.places.length && (
                <button
                  className="button button-outline"
                  disabled={busy}
                  onClick={() => showMore(false)}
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
            {trio.length > 0 && (
              <>
                <h2 aria-live="polite">
                  {result
                    ? trio.length === 1
                      ? 'Chỉ có một kèo phù hợp'
                      : 'Chốt kèo rồi! 💕'
                    : turnLabel}
                </h2>
                {!result && (
                  <p>Chạm vào thẻ muốn gạch bỏ. Kèo cuối cùng sẽ thắng.</p>
                )}
                <div className="trio-grid">
                  {trio.map((item, index) => {
                    const removed = vetoed.includes(item.id);
                    const winner = result?.activity.id === item.id;
                    return (
                      <div
                        className={
                          'trio-card' +
                          (removed ? ' is-vetoed' : winner ? ' is-winner' : '')
                        }
                        key={item.id}
                      >
                        <button
                          type="button"
                          className={
                            'trio-face ' +
                            GAME_PASTELS[index] +
                            (removed || winner ? '' : ' trio-veto-btn')
                          }
                          disabled={busy || removed || winner}
                          aria-label={
                            (removed ? 'Đã bỏ ' : winner ? 'Đã chốt ' : 'Bỏ ') +
                            item.name
                          }
                          onClick={() => vetoCard(item.id)}
                        >
                          <Image
                            className="trio-art"
                            src={'/illustrations/dates/' + item.id + '.svg'}
                            width={200}
                            height={112}
                            unoptimized
                            alt=""
                          />
                          <span className="trio-info">
                            <span className="eyebrow">
                              {item.category.name}
                            </span>
                            <strong>{item.name}</strong>
                            <small>{item.placeCount} địa điểm</small>
                          </span>
                          <span className="trio-stamp">
                            {winner ? (
                              <Heart size={15} fill="currentColor" />
                            ) : (
                              <X size={15} />
                            )}
                            {removed ? 'Đã bỏ' : winner ? 'Đã chốt' : 'Gạch bỏ'}
                          </span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
            <button
              type="button"
              className="game-text-action"
              disabled={busy}
              onClick={
                !result && vetoed.length ? () => setVetoed([]) : drawTrio
              }
            >
              <RotateCcw size={16} />
              {busy
                ? 'Đang chia thẻ…'
                : result
                  ? 'Chơi lại'
                  : vetoed.length
                    ? 'Hoàn tác'
                    : 'Bốc lại'}
            </button>
          </div>
        )}

        {mode === 'match' && (
          <div className="match-stage">
            {matchPhase === 'idle' && (
              <>
                <Mascot small />
                <h2>Tâm đầu ý hợp — Quẹt ❤️ hoặc ✖️</h2>
                <p>
                  Mỗi người lần lượt xem cùng một bộ tối đa 10 thẻ.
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
                    {matchPhase === 'p1' ? 'Lượt người 1' : 'Lượt người 2'}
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
                  <AnimatePresence
                    mode="wait"
                    custom={swipeDir}
                    onExitComplete={() => setTransitioning(false)}
                  >
                    <motion.div
                      key={`${matchPhase}-${currentCard.id}`}
                      custom={swipeDir}
                      className={
                        'swipe-card ' +
                        GAME_PASTELS[cardIndex % GAME_PASTELS.length]
                      }
                      drag="x"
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
                        {currentCard.category?.name || 'Hoạt động'} ·{' '}
                        {currentCard.placeCount} địa điểm
                      </span>
                      <h3>{currentCard.name}</h3>

                      <small className="swipe-hint">
                        Vuốt trái để bỏ qua, vuốt phải để thích
                      </small>
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="swipe-actions">
                  <button
                    type="button"
                    className="swipe-btn swipe-nope"
                    aria-label="Bỏ qua hoạt động này"
                    disabled={busy || transitioning}
                    onClick={() => void swipeCard(false)}
                  >
                    <X size={19} strokeWidth={2.8} /> Bỏ qua
                  </button>
                  <button
                    type="button"
                    className="swipe-btn swipe-like"
                    aria-label="Thả tim hoạt động này"
                    disabled={busy || transitioning}
                    onClick={() => void swipeCard(true)}
                  >
                    <Heart size={18} fill="currentColor" /> Thích
                  </button>
                </div>
              </div>
            )}

            {matchPhase === 'handoff' && (
              <div className="handoff-box">
                <Mascot small />
                <h2>Đến lượt người 2</h2>
                <p>Chuyền điện thoại nhé. Lựa chọn của người 1 đã được ẩn.</p>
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
                    Bắt đầu lượt 2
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
                    {matchedActivities.length > 1 && (
                      <label className="field game-match-picker">
                        Xem địa điểm theo kèo
                        <select
                          value={result?.activity.id}
                          onChange={(e) => {
                            const choice = matchedActivities.find(
                              (a) => a.id === e.target.value,
                            );
                            if (choice) selectActivity(choice);
                          }}
                        >
                          {matchedActivities.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.name} · {m.placeCount} địa điểm
                            </option>
                          ))}
                        </select>
                      </label>
                    )}
                  </>
                ) : (
                  <>
                    <h2>Ôi chưa trùng kèo nào rồi 😅</h2>
                    <p>
                      {anyLikedIds.length
                        ? 'Có thể bốc ngẫu nhiên một kèo ít nhất một người thích.'
                        : 'Cả hai đã bỏ qua tất cả thẻ. Thử chơi lại nhé!'}
                    </p>
                  </>
                )}

                <div className="button-row">
                  <button
                    type="button"
                    className="game-text-action"
                    disabled={busy}
                    onClick={startMatchDeck}
                  >
                    <RotateCcw size={18} />
                    Chơi lại
                  </button>
                  {matchedActivities.length === 0 && otherLikes.length > 0 && (
                    <button
                      type="button"
                      className="button button-outline"
                      disabled={busy}
                      onClick={() =>
                        selectActivity(shuffle([...otherLikes])[0])
                      }
                    >
                      <Sparkles size={17} />
                      Chọn đại 1 kèo đã thả tim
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
              <Sparkles
                size={24}
                style={{ display: 'inline', marginRight: 8 }}
              />
              {result.activity?.name || 'Chiếc hộp chưa có lựa chọn phù hợp'}
            </h2>
            {result.challenge && (
              <div className="challenge-pill">{result.challenge}</div>
            )}
            <p>
              {result.start === 0
                ? `Đang hiện ${result.end}`
                : `Địa điểm ${result.start + 1}–${result.end}`}{' '}
              / {result.places.length} địa điểm phù hợp
            </p>
            {mode === 'box' && (
              <p className="game-pick">
                🎁 Tụi mình chọn{' '}
                <strong>{result.places[result.start].name}</strong>
              </p>
            )}
            <div className="place-grid">
              {result.places.slice(result.start, result.end).map((p, idx) => (
                <PlaceCard
                  place={p}
                  onPreview={openPreview}
                  key={p.id}
                  accentClass={GAME_PASTELS[idx % GAME_PASTELS.length]}
                />
              ))}
            </div>
            {result.end < result.places.length && (
              <div className="button-row">
                <button
                  type="button"
                  className="button button-outline"
                  disabled={busy}
                  onClick={() => showMore(true)}
                >
                  Xem thêm{' '}
                  {Math.min(PAGE_SIZE, result.places.length - result.end)} địa
                  điểm
                </button>
              </div>
            )}
          </motion.section>
        )}
      </AnimatePresence>
      <dialog
        ref={dialog}
        className="game-place-preview"
        aria-label={preview?.name}
        onCancel={(event) => {
          event.preventDefault();
          window.history.back();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) window.history.back();
        }}
      >
        {preview && (
          <div>
            <button
              type="button"
              className="button button-outline"
              onClick={() => window.history.back()}
            >
              <X size={17} /> Quay lại gợi ý
            </button>
            <PlaceDetails place={preview} />
          </div>
        )}
      </dialog>
    </>
  );
}
