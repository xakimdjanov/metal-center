import { useState, useEffect, useCallback, useRef } from 'react';
import { showError } from '../api/client';

// Ma'lumot yuklash: fetcher(params) → { data, loading, reload }
export default function useFetch(fetcher, params, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const ref = useRef(fetcher);
  ref.current = fetcher;
  const seq = useRef(0); // faqat eng oxirgi so'rov javobi qo'llanadi
  const key = JSON.stringify(params ?? {});

  const reload = useCallback(async () => {
    const id = ++seq.current;
    setLoading(true);
    try {
      const res = await ref.current(JSON.parse(key));
      if (id === seq.current) setData(res);
    } catch (e) {
      if (id === seq.current) showError(e);
    } finally {
      if (id === seq.current) setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, ...deps]);

  useEffect(() => { reload(); }, [reload]);
  return { data, loading, reload, setData };
}
