import { useEffect, useState } from 'react';
import axios from 'axios';
import api from '../api/axiosClient.js';

export default function useProductSearch(params = {}) {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadCount, setReloadCount] = useState(0);

  const q = params.q ?? '';
  const category = params.category ?? '';
  const status = params.status ?? '';
  const rawPage = Number(params.page);
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;
  const rawLimit = Number(params.limit);
  const limit = Number.isInteger(rawLimit) && rawLimit >= 1 ? rawLimit : 8;

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const query = { page, limit };
        const trimmedQ = String(q).trim();
        if (trimmedQ) query.q = trimmedQ;
        if (category) query.category = category;
        if (status) query.status = status;

        const res = await api.get('/products', {
          params: query,
          signal: controller.signal,
        });

        if (!active) return;
        setData(Array.isArray(res.data?.data) ? res.data.data : []);
        setTotal(Number(res.data?.total) || 0);
      } catch (err) {
        if (!active || axios.isCancel(err) || err?.name === 'CanceledError' || err?.code === 'ERR_CANCELED') {
          return;
        }
        setError(err.response?.data?.message ?? err.message ?? 'Có lỗi xảy ra');
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      active = false;
      controller.abort();
    };
  }, [q, category, status, page, limit, reloadCount]);

  function reload() {
    setReloadCount((c) => c + 1);
  }

  return { data, setData, total, setTotal, loading, error, reload };
}
