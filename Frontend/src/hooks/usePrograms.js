/**
 * Programs Hook
 * Hook for fetching programs, focus areas, and provinces data
 */

import { useApi } from './useApi';
import { getAllPrograms, getProgramById, getFocusAreas, getProvinces } from '../services/programs.service';

/**
 * usePrograms Hook
 * Fetches all programs
 * @returns {object} - { programs, loading, error, refetch }
 */
export const usePrograms = () => {
  const { data, loading, error, refetch } = useApi(getAllPrograms, [], true);

  return {
    programs: data || [],
    loading,
    error,
    refetch,
  };
};

/**
 * useSingleProgram Hook
 * Fetches single program by ID
 * @param {string} id - Program ID
 * @param {boolean} immediate - Fetch immediately (default: true)
 * @returns {object} - { program, loading, error, refetch }
 */
export const useSingleProgram = (id, immediate = true) => {
  const fetchProgram = async () => {
    if (!id) return null;
    return getProgramById(id);
  };

  const { data, loading, error, refetch } = useApi(fetchProgram, [id], immediate && !!id);

  return {
    program: data,
    loading,
    error,
    refetch,
  };
};

/**
 * useFocusAreas Hook
 * Fetches all focus areas
 * @returns {object} - { focusAreas, loading, error, refetch }
 */
export const useFocusAreas = () => {
  const { data, loading, error, refetch } = useApi(getFocusAreas, [], true);

  return {
    focusAreas: data || [],
    loading,
    error,
    refetch,
  };
};

/**
 * useProvinces Hook
 * Fetches all provinces
 * @returns {object} - { provinces, loading, error, refetch }
 */
export const useProvinces = () => {
  const { data, loading, error, refetch } = useApi(getProvinces, [], true);

  return {
    provinces: data || [],
    loading,
    error,
    refetch,
  };
};



