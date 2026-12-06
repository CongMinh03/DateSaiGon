'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

const STORAGE_KEY = 'henho_visitor_id';

function getVisitorId() {
  try {
    const existing = window.localStorage.getItem(STORAGE_KEY);
    if (existing && existing.length >= 8) return existing;
    const generated =
      typeof window.crypto?.randomUUID === 'function'
        ? window.crypto.randomUUID()
        : Math.random().toString(36).slice(2) + Date.now().toString(36);
    window.localStorage.setItem(STORAGE_KEY, generated);
    return generated;
  } catch {
    return 'guest-' + Date.now().toString(36);
  }
}

export function VisitTracker() {
  const path = usePathname();

  useEffect(() => {
    if (!path || path.startsWith('/admin')) return;
    const visitorId = getVisitorId();
    void fetch('/api/visit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ visitorId, path: path.slice(0, 200) }),
      keepalive: true,
    }).catch(() => {});
  }, [path]);

  return null;
}
