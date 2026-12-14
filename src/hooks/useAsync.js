import { useCallback, useEffect, useRef, useState } from 'react';

/** Carrega dados e oferece `act` para salvar e recarregar em seguida. */
export function useAsync(loader, deps) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const latest = useRef(0);

  const reload = useCallback(async () => {
    const call = ++latest.current;
    try {
      const result = await loader();
      if (call === latest.current) setData(result);
    } catch (e) {
      if (call === latest.current) setError(e.message);
    }
  }, deps);

  useEffect(() => {
    setData(null);
    setError('');
    reload();
  }, [reload]);

  const act = async (action) => {
    setBusy(true);
    setError('');
    try {
      await action();
      await reload();
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    } finally {
      setBusy(false);
    }
  };

  return { data, error, busy, act, reload };
}
