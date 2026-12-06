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

export type SessionUser = {
  name: string | null;
  username: string | null;
  role: string;
} | null;

type SessionState = {
  user: SessionUser;
  favoriteIds: Set<string>;
  loaded: boolean;
  setFavoriteLocal: (placeId: string, saved: boolean) => void;
};

const SessionContext = createContext<SessionState>({
  user: null,
  favoriteIds: new Set(),
  loaded: false,
  setFavoriteLocal: () => {},
});

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser>(null);
  const [favArray, setFavArray] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;

    const load = () => {
      fetch('/api/auth/me', { cache: 'no-store' })
        .then((res) => (res.ok ? res.json() : null))
        .then((json) => {
          if (!active) return;
          if (json?.data) {
            setUser(json.data.user ?? null);
            setFavArray(
              Array.isArray(json.data.favoriteIds) ? json.data.favoriteIds : [],
            );
          }
          setLoaded(true);
        })
        .catch(() => {
          if (active) setLoaded(true);
        });
    };

    load();
    window.addEventListener('auth-changed', load);
    return () => {
      active = false;
      window.removeEventListener('auth-changed', load);
    };
  }, []);

  const setFavoriteLocal = useCallback((placeId: string, saved: boolean) => {
    setFavArray((prev) =>
      saved
        ? prev.includes(placeId)
          ? prev
          : [...prev, placeId]
        : prev.filter((id) => id !== placeId),
    );
  }, []);

  const favoriteIds = useMemo(() => new Set(favArray), [favArray]);

  const value = useMemo(
    () => ({
      user,
      favoriteIds,
      loaded,
      setFavoriteLocal,
    }),
    [user, favoriteIds, loaded, setFavoriteLocal],
  );

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}

export function useAppSession() {
  return useContext(SessionContext);
}
