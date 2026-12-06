'use client';
import { useRouter } from 'next/navigation';
import { MapPin, Wallet, Sparkles, Search } from 'lucide-react';
import { useEffect, useState } from 'react';

type PlaceSuggestion = { id: string; name: string; slug: string; area: string };

export function QuickFilter({ areas }: { areas: string[] }) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);

  useEffect(() => {
    const value = query.trim();
    if (value.length < 2) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoadingSuggestions(true);
      try {
        const response = await fetch(
          '/api/places?q=' + encodeURIComponent(value) + '&suggest=1',
          { signal: controller.signal, cache: 'no-store' },
        );
        const json = await response.json();
        if (!response.ok) throw new Error(json.error);
        const resultItems = Array.isArray(json.data)
          ? json.data
          : json.data.items || [];
        setSuggestions(
          resultItems.slice(0, 5).map((place: PlaceSuggestion) => ({
            id: place.id,
            name: place.name,
            slug: place.slug,
            area: place.area,
          })),
        );
        setSuggestionsOpen(true);
      } catch {
        if (!controller.signal.aborted) setSuggestions([]);
      } finally {
        if (!controller.signal.aborted) setLoadingSuggestions(false);
      }
    }, 300);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  return (
    <form
      className="quick-filter"
      action={(form) => {
        const q = new URLSearchParams();
        for (const [key, value] of form.entries())
          if (value) q.set(key, value.toString());
        router.push('/explore?' + q.toString());
      }}
    >
      <label className="quick-filter-search">
        <Search size={20} />
        <span>
          Tìm tên hoặc loại hình
          <input
            name="q"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              if (event.target.value.trim().length < 2) {
                setSuggestions([]);
                setSuggestionsOpen(false);
              } else setSuggestionsOpen(true);
            }}
            onFocus={() => query.trim().length >= 2 && setSuggestionsOpen(true)}
            placeholder="Pizza 4P's, rooftop, photobooth…"
            maxLength={100}
            autoComplete="off"
            aria-autocomplete="list"
            aria-controls="quick-filter-suggestions"
          />
        </span>
      </label>
      {suggestionsOpen && query.trim().length >= 2 && (
        <div
          id="quick-filter-suggestions"
          className="quick-filter-suggestions"
          role="listbox"
          aria-label="Gợi ý địa điểm"
        >
          {loadingSuggestions ? (
            <span className="quick-filter-suggestion-status">Đang tìm…</span>
          ) : suggestions.length ? (
            suggestions.map((place) => (
              <button
                type="button"
                role="option"
                aria-selected="false"
                className="quick-filter-suggestion"
                key={place.id}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => router.push('/places/' + place.slug)}
              >
                <strong>{place.name}</strong>
                <small>{place.area}</small>
              </button>
            ))
          ) : (
            <span className="quick-filter-suggestion-status">
              Chưa thấy địa điểm phù hợp
            </span>
          )}
        </div>
      )}
      <label>
        <MapPin size={20} />
        <span>
          Khu vực
          <select name="area">
            <option value="">Khắp Sài Gòn</option>
            {areas.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </span>
      </label>
      <label>
        <Wallet size={20} />
        <span>
          Ngân sách / 1 người
          <select name="budget">
            <option value="">Thoải mái một chút</option>
            <option value="200000">Dưới 200.000đ</option>
            <option value="500000">Dưới 500.000đ</option>
            <option value="1000000">Dưới 1.000.000đ</option>
          </select>
        </span>
      </label>
      <label>
        <Sparkles size={20} />
        <span>
          Không gian
          <select name="indoor">
            <option value="">Tùy hứng hôm nay</option>
            <option value="true">Ấm áp trong nhà</option>
            <option value="false">Hít thở ngoài trời</option>
          </select>
        </span>
      </label>
      <button className="button button-primary" type="submit">
        <Search size={18} />
        Tìm chỗ hẹn
      </button>
    </form>
  );
}
