'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
const SessionContext = createContext({
  favoriteIds: new Set<string>(),
  loaded: false,
  setFavoriteLocal: (() => {}) as (id: string, saved: boolean) => void,
});
export function SessionProvider({ children }: { children: ReactNode }) {
  const [favArray, setFavArray] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    function load() {
      try {
        const ids = JSON.parse(localStorage.getItem('hen:favorites') || '[]');
        setFavArray(
          Array.isArray(ids) ? ids.filter((x) => typeof x === 'string') : [],
        );
      } catch {
        setFavArray([]);
      }
      setLoaded(true);
    }
    load();
    window.addEventListener('storage', load);
    return () => window.removeEventListener('storage', load);
  }, []);
  const setFavoriteLocal = useCallback(
    (id: string, saved: boolean) => {
      const next = saved
        ? [...new Set([...favArray, id])]
        : favArray.filter((x) => x !== id);
      try {
        localStorage.setItem('hen:favorites', JSON.stringify(next));
      } catch {
        throw Error('Trình duyệt đang chặn lưu dữ liệu.');
      }
      setFavArray(next);
    },
    [favArray],
  );
  const favoriteIds = useMemo(() => new Set(favArray), [favArray]);

  const value = useMemo(
    () => ({
      favoriteIds,
      loaded,
      setFavoriteLocal,
    }),
    [favoriteIds, loaded, setFavoriteLocal],
  );

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}

export function useAppSession() {
  return useContext(SessionContext);
}
