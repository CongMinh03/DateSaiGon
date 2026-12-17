'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Search, X } from 'lucide-react';

export function PlaceSearchInput({
  defaultValue = '',
  name = 'q',
  placeholder = 'Tên địa điểm, địa chỉ…',
}: {
  defaultValue?: string;
  name?: string;
  placeholder?: string;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState({ query: defaultValue, value: defaultValue });
  if (draft.query !== defaultValue) {
    setDraft({ query: defaultValue, value: defaultValue });
  }
  const value = draft.value;
  const [isPending, startTransition] = useTransition();
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => {
    return () => window.clearTimeout(timer.current);
  }, [defaultValue]);

  function changeSearch(next: string) {
    setDraft({ query: defaultValue, value: next });
    window.clearTimeout(timer.current);
    const previous = window.location.href;
    timer.current = window.setTimeout(() => {
      if (window.location.href !== previous) return;
      const params = new URLSearchParams(window.location.search);
      const query = next.trim();
      if (query === (params.get(name) ?? '')) return;
      if (query) params.set(name, query);
      else params.delete(name);
      params.delete('page');
      startTransition(() => {
        router.replace('/explore?' + params.toString(), { scroll: false });
      });
    }, 350);
  }

  return (
    <div
      data-search-pending={isPending}
      className={
        'field search-suggest-field' + (isPending ? ' is-searching' : '')
      }
    >
      <div className="search-label-row">
        <label htmlFor="explore-search-input">Tìm kiếm</label>
        <span
          className={'search-status-pill' + (isPending ? ' is-visible' : '')}
          aria-live="polite"
        >
          {isPending && (
            <>
              <Loader2 size={13} className="search-spin" aria-hidden="true" />
              <span>Đang tìm</span>
              <span className="search-dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            </>
          )}
        </span>
      </div>
      <div className="search-input-wrap">
        <Search size={16} className="search-input-icon" aria-hidden="true" />
        <input
          id="explore-search-input"
          name={name}
          value={value}
          onChange={(event) => changeSearch(event.target.value)}
          placeholder={placeholder}
          maxLength={100}
          autoComplete="off"
          aria-label="Tìm tên địa điểm hoặc địa chỉ"
        />
        {value && (
          <button
            type="button"
            className="search-clear-btn"
            aria-label="Xóa từ khóa tìm kiếm"
            onClick={() => changeSearch('')}
          >
            <X size={14} strokeWidth={2.6} />
          </button>
        )}
      </div>
    </div>
  );
}
