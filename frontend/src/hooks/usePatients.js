import { useCallback, useEffect, useState } from "react";
import { listPatients } from "../services/api";

export function usePatients(filters, refreshKey = 0) {
  const [data, setData] = useState({ items: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPatients = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await listPatients(filters);
      setData(result);
    } catch (err) {
      setError(err.message || "Failed to load patients.");
      setData({ items: [], total: 0 });
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.search, filters.ward, filters.department, filters.doctor, refreshKey]);

  useEffect(() => {
    fetchPatients();
  }, [fetchPatients]);

  return { ...data, loading, error, refetch: fetchPatients };
}
