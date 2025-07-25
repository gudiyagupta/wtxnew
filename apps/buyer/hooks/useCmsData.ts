// hooks/useCMSData.ts
import { useEffect, useState } from 'react';
import { fetchCMSData } from '../utils/axiosClient';
export const useCMSData = <T>(endpoint: string,params?: Record<string, any>) => {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCMSData<T>(endpoint,params)
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [endpoint]);

  return { data, loading };
};
