import { createContext, useContext, useState, type ReactNode } from 'react';
import { seed } from './seed';
import type { Database, Role } from './model';

type Preferences = {
  role: Role | null;
  restaurant: string;
  theme: 'light' | 'dark';
};
const defaults: Preferences = { role: null, restaurant: 'r0', theme: 'light' };
const keys = {
  database: 'restovant.database.v1',
  settings: 'restovant.preferences.v1',
};
function read<T>(key: string, fallback: () => T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback();
  } catch {
    return fallback();
  }
}
type Store = {
  db: Database;
  prefs: Preferences;
  error: string;
  update: (fn: (db: Database) => Database) => boolean;
  settings: (change: Partial<Preferences>) => void;
  reset: () => void;
};
const Context = createContext<Store | null>(null);
export function Provider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState(() => read(keys.database, seed));
  const [prefs, setPrefs] = useState(() => read(keys.settings, () => defaults));
  const [error, setError] = useState('');
  function persist<T>(key: string, value: T, apply: (data: T) => void) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      apply(value);
      setError('');
      return true;
    } catch {
      setError(
        'Не удалось сохранить изменения. Проверьте доступ к хранилищу браузера или уменьшите размер фотографии.',
      );
      return false;
    }
  }
  return (
    <Context.Provider
      value={{
        db,
        prefs,
        error,
        update: (fn) => persist(keys.database, fn(db), setDb),
        settings: (change) =>
          persist(keys.settings, { ...prefs, ...change }, setPrefs),
        reset: () => {
          persist(keys.database, seed(), setDb);
          persist(keys.settings, { ...defaults, role: prefs.role }, setPrefs);
        },
      }}
    >
      <div className="theme" data-theme={prefs.theme}>
        {error && (
          <div className="storage-error" role="alert">
            {error}
          </div>
        )}
        {children}
      </div>
    </Context.Provider>
  );
}
export function useStore() {
  const store = useContext(Context);
  if (!store) throw new Error('Restovant store is missing');
  return store;
}
