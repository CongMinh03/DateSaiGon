'use client';
import { useState, useEffect } from 'react';
import { loadPlaces, type PlaceView } from '@/lib/static-catalog';
export function usePlaces() {
  const [places, set] = useState<PlaceView[] | null>(null);
  const [error, fail] = useState(false);
  useEffect(() => {
    let live = true;
    loadPlaces()
      .then((rows) => {
        if (live) set(rows);
      })
      .catch(() => {
        if (live) fail(true);
      });
    return () => {
      live = false;
    };
  }, []);
  return { places, error };
}
