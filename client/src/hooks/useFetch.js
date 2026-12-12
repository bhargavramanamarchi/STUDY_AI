import { useCallback, useEffect, useState } from "react";

export function useFetch(fetchFn, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const execute = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await fetchFn();
      setData(result);
      return result;
    } catch (err) {
      setError(err?.message || "Failed to load data.");
      return null;
    } finally {
      setLoading(false);
    }
    // oxlint-disable-next-line react-hooks/exhaustive-deps, react/use-memo
  }, deps);

  useEffect(() => {
    execute();
  }, [execute]);

  return { data, setData, loading, error, refetch: execute };
}
