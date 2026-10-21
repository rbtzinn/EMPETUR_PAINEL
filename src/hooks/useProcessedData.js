import { useCallback, useEffect, useMemo, useState } from "react";
import { getCsvUrlsKey, loadDashboardData } from "../utils/DataProcessor";

export function useProcessedData(csvUrls) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);

  const cacheKey = useMemo(() => getCsvUrlsKey(csvUrls), [csvUrls]);

  useEffect(() => {
    let isMounted = true;

    setLoading(true);
    setError(null);

    loadDashboardData(csvUrls)
      .then((rows) => {
        if (!isMounted) return;
        setData(rows);
        setLoading(false);
      })
      .catch((loadError) => {
        console.error("Erro ao carregar a base do painel:", loadError);
        if (!isMounted) return;
        setData([]);
        setError(loadError);
        setLoading(false);
      });

    return () => {
      isMounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cacheKey, attempt]);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  return { data, loading, error, retry };
}
