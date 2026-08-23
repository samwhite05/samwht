'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  MONEY_KEY,
  STORAGE_KEY,
  emptyStore,
  loadStore,
  saveStore,
  type TimesheetStore,
} from '@/lib/timesheet/store';

const SYNC_KEY = 'samwht.timesheet.sync';

type TimesheetContextValue = {
  store: TimesheetStore;
  ready: boolean;
  showMoney: boolean;
  setShowMoney: (value: boolean) => void;
  update: (updater: (current: TimesheetStore) => TimesheetStore) => void;
  replace: (next: TimesheetStore) => void;
};

const TimesheetContext = createContext<TimesheetContextValue | null>(null);

export function TimesheetProvider({ children }: { children: React.ReactNode }) {
  const [store, setStore] = useState<TimesheetStore>(emptyStore);
  const [ready, setReady] = useState(false);
  const [showMoney, setShowMoneyState] = useState(true);

  useEffect(() => {
    setStore(loadStore());
    setShowMoneyState(window.localStorage.getItem(MONEY_KEY) !== '0');
    setReady(true);
  }, []);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === SYNC_KEY || event.key === STORAGE_KEY) {
        setStore(loadStore());
      }
      if (event.key === MONEY_KEY) {
        setShowMoneyState(event.newValue !== '0');
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const persist = useCallback((next: TimesheetStore) => {
    saveStore(next);
    window.localStorage.setItem(SYNC_KEY, String(Date.now()));
  }, []);

  const update = useCallback(
    (updater: (current: TimesheetStore) => TimesheetStore) => {
      setStore((current) => {
        const next = updater(current);
        persist(next);
        return next;
      });
    },
    [persist],
  );

  const replace = useCallback(
    (next: TimesheetStore) => {
      persist(next);
      setStore(next);
    },
    [persist],
  );

  const setShowMoney = useCallback((value: boolean) => {
    setShowMoneyState(value);
    window.localStorage.setItem(MONEY_KEY, value ? '1' : '0');
  }, []);

  const value = useMemo(
    () => ({ store, ready, showMoney, setShowMoney, update, replace }),
    [store, ready, showMoney, setShowMoney, update, replace],
  );

  return <TimesheetContext.Provider value={value}>{children}</TimesheetContext.Provider>;
}

export function useTimesheet() {
  const context = useContext(TimesheetContext);
  if (!context) throw new Error('useTimesheet must be used within TimesheetProvider');
  return context;
}
