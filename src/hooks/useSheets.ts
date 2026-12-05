'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { IMG_SRC, SOURCES, type Source } from '@/lib/config';
import { pruneCache } from '@/lib/csv';
import { loadError, loadImages, loadSheet, type Sheet } from '@/lib/sheets';

export interface TabState { sheet?: Sheet; error?: string }

/** Loads every tab on mount. */
export function useSheets() {
  const [tabs, setTabs] = useState<Record<string, TabState>>({});
  const [images, setImages] = useState<Map<string, string>>(new Map());
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState({ loaded: 0, total: 0 });
  const [retry, setRetry] = useState<{ key: string; msg: string } | null>(null);
  const inFlight = useRef(new Map<string, Promise<void>>());

  const patch = (key: string, p: TabState) => setTabs(t => ({ ...t, [key]: { ...t[key], ...p } }));

  // A tab already being fetched shares that fetch instead of starting a second one.
  const loadOne = useCallback((src: Source, force?: boolean) => {
    const running = inFlight.current.get(src.key);
    if (running) return running;
    const p = loadSheet(src, { force, onStale: sheet => patch(src.key, { sheet }), onRetry: (a, n) => setRetry({ key: src.key, msg: `Đang thử lại ${src.name} (${a}/${n})…` }) })
      .then(sheet => patch(src.key, { sheet, error: undefined }))
      .catch(e => patch(src.key, { error: loadError(e) })) // keep the previous data, if any: stale beats nothing
      .finally(() => { inFlight.current.delete(src.key); setRetry(r => r?.key === src.key ? null : r); }); // only clear this tab's own retry note
    inFlight.current.set(src.key, p);
    return p;
  }, []);

  const reload = useCallback(async (force?: boolean) => {
    let loaded = 0;
    setLoading(true);
    setProgress({ loaded, total: SOURCES.length });
    loadImages(force, setImages).then(setImages).catch(() => {}); // images are a nice-to-have: without them the lookup still works
    await Promise.all(SOURCES.map(src => loadOne(src, force).then(() => {
      setProgress({ loaded: ++loaded, total: SOURCES.length });
    })));
    setLoading(false);
  }, [loadOne]);

  useEffect(() => {
    reload();
    pruneCache([...SOURCES, IMG_SRC]);
  }, [reload]);

  return { tabs, images, loading, progress, retry: retry?.msg, reload };
}
