/**
 * Success Stories Hook
 * Custom hook for fetching success stories data
 */

import { useState, useEffect } from 'react';
import { getSuccessStories } from '../services/resources.service';

export const useSuccessStories = (params = {}) => {
  const [successStories, setSuccessStories] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchSuccessStories = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getSuccessStories(params);
      setSuccessStories(result.data || []);
      setPagination(result.pagination || null);
    } catch (err) {
      setError(err);
      console.error('Error fetching success stories:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuccessStories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(params)]);

  return {
    successStories,
    pagination,
    loading,
    error,
    refetch: fetchSuccessStories,
  };
};

