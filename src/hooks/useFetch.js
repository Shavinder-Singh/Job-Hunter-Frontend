import { useEffect, useState } from 'react';
import { api } from '../api.js';

// GET helper with loading/error state, cancellation of stale responses and retry().
// Pass null as the path to skip fetching. keepPrev keeps old data visible while reloading.
export function useFetch(path, { keepPrev = false } = {}) {
  const [state, setState] = useState({ data: null, loading: path !== null, error: '' });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (path === null) { setState({ data: null, loading: false, error: '' }); return; }
    let live = true;
    setState((s) => ({ data: keepPrev ? s.data : null, loading: true, error: '' }));
    api(path)
      .then((data) => live && setState({ data, loading: false, error: '' }))
      .catch((e) => live && setState({ data: null, loading: false, error: e.message }));
    return () => { live = false; };
  }, [path, tick]); // eslint-disable-line react-hooks/exhaustive-deps

  return { ...state, retry: () => setTick((t) => t + 1) };
}
