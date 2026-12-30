'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import { describeError } from '@/lib/errors';

/**
 * Loads on mount and again when `key` changes. Errors go to a toast; `error` is kept so the page can offer a retry
 * instead of an empty state.
 */
export function useLoad<T>(fetcher: () => Promise<T>, key = '') {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<unknown>(null);
  const latest = useRef(fetcher);
  useEffect(() => {
    latest.current = fetcher;
  });
  const seq = useRef(0);

  const reload = useCallback(async () => {
    const id = ++seq.current;
    try {
      const d = await latest.current();
      if (id !== seq.current) return;
      setData(d);
      setError(null);
    } catch (e) {
      if (id !== seq.current) return;
      setError(e);
      toast.error(describeError(e), { id: 'load-error' });
    }
  }, []);

  useEffect(() => {
    reload();
  }, [key, reload]);

  return { data, setData, error, reload };
}
