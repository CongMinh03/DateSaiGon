'use client';
import { filterPlaces, loadPlaces } from '@/lib/static-catalog';
import { useRouter } from 'next/navigation';
import { MapPin, Wallet, Sparkles, Search } from 'lucide-react';
import { useEffect, useState } from 'react';

type PlaceSuggestion = { id: string; name: string; slug: string; area: string };

export function QuickFilter({ areas }: { areas: string[] }) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState({ area: '', budget: '', indoor: '' });
  const [failed, setFailed] = useState(false);
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);

  useEffect(() => {
    const value = query.trim();
    if (!suggestionsOpen || value.length < 2) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setFailed(false);
      try {
        const resultItems = filterPlaces(await loadPlaces(), {
          q: value,
          ...filters,
          budget: filters.budget ? Number(filters.budget) : undefined,
        });
        if (controller.signal.aborted) return;
        setSuggestions(
          resultItems.slice(0, 5).map((place: PlaceSuggestion) => ({
            id: place.id,
            name: place.name,
            slug: place.slug,
            area: place.area,
          })),
        );
      } catch {
        if (!controller.signal.aborted) {
          setFailed(true);
          setSuggestions([]);
        }
      } finally {
        if (!controller.signal.aborted) setLoadingSuggestions(false);
      }
    }, 300);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, filters, suggestionsOpen]);

  return (
    <form
      className="quick-filter"
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          if (suggestionsOpen) e.currentTarget.querySelector('input')?.focus();
          setSuggestionsOpen(false);
        }
        if (suggestionsOpen && ['ArrowDown', 'ArrowUp'].includes(e.key)) {
          const choices = Array.from(
            e.currentTarget.querySelectorAll<HTMLButtonElement>(
              '.quick-filter-suggestion',
            ),
          );
          if (!choices.length) return;
          e.preventDefault();
          const index = choices.findIndex((choice) => choice === e.target);
          const next = e.key === 'ArrowDown' ? index + 1 : index - 1;
          choices[
            (index === -1 && next < 0
              ? choices.length - 1
              : next + choices.length) % choices.length
          ].focus();
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget))
          setSuggestionsOpen(false);
      }}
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
              setLoadingSuggestions(true);
              if (event.target.value.trim().length < 2) {
                setSuggestions([]);
                setSuggestionsOpen(false);
              } else setSuggestionsOpen(true);
            }}
            onFocus={() => {
              if (query.trim().length >= 2 && !suggestionsOpen) {
                setLoadingSuggestions(true);
                setSuggestionsOpen(true);
              }
            }}
            role="combobox"
            aria-expanded={suggestionsOpen}
            placeholder="Tìm quán, cafe, photobooth…"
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
              {failed
                ? 'Chưa tải được gợi ý. Thử lại nhé.'
                : 'Chưa thấy địa điểm phù hợp'}
            </span>
          )}
        </div>
      )}
      <label>
        <MapPin size={20} />
        <span>
          Khu vực
          <select
            name="area"
            value={filters.area}
            onFocus={() => setSuggestionsOpen(false)}
            onChange={(e) => setFilters({ ...filters, area: e.target.value })}
          >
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
          <select
            name="budget"
            value={filters.budget}
            onFocus={() => setSuggestionsOpen(false)}
            onChange={(e) => setFilters({ ...filters, budget: e.target.value })}
          >
            <option value="">Tất cả mức giá</option>
            <option value="0">Miễn phí</option>
            <option value="200000">Đến 200.000đ</option>
            <option value="500000">Đến 500.000đ</option>
            <option value="1000000">Đến 1.000.000đ</option>
          </select>
        </span>
      </label>
      <label>
        <Sparkles size={20} />
        <span>
          Không gian
          <select
            name="indoor"
            value={filters.indoor}
            onFocus={() => setSuggestionsOpen(false)}
            onChange={(e) => setFilters({ ...filters, indoor: e.target.value })}
          >
            <option value="">Mọi không gian</option>
            <option value="true">Trong nhà</option>
            <option value="false">Ngoài trời</option>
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
