import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import useFetch from './useFetch';

// Ro'yxat sahifalari uchun filtr + pagination + debounce qidiruv
export default function useList(fetcher, initial = {}) {
  const [url] = useSearchParams(); // dashboard kartasidan kelganda davr URL da bo'ladi
  const [filters, setFilters] = useState(() => ({ page: 1, limit: 20, ...initial, ...(url.get('from') && { from: url.get('from'), to: url.get('to') || '' }) }));
  const [search, setSearch] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setFilters((f) => (f.search === search ? f : { ...f, search, page: 1 })), 350);
    return () => clearTimeout(t);
  }, [search]);

  const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== '' && v != null));
  const { data, loading, reload } = useFetch(fetcher, params);

  const setFilter = (key, value) => setFilters((f) => ({ ...f, [key]: value, page: key === 'page' ? value : 1 }));
  const setMany = (obj) => setFilters((f) => ({ ...f, ...obj, page: 1 }));

  const keys = new Set([...Object.keys(filters), ...Object.keys(initial)]);
  const dirty = !!search || [...keys].some((k) => !['page', 'limit', 'search'].includes(k) && (filters[k] || '') !== (initial[k] || ''));
  const reset = () => { setSearch(''); setFilters({ page: 1, limit: 20, ...initial }); };

  return { dirty, reset, filters, setFilter, setMany, search, setSearch, data, loading, reload };
}
