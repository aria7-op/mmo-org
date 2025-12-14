/**
 * Events Hook
 * Hook for fetching events data
 */

import { useState, useEffect } from 'react';
import { getAllEvents, getEventById } from '../services/events.service';

/**
 * useEvents Hook
 * Fetches events list with filters
 * @param {object} params - Query parameters (page, limit, status, search, upcoming, past)
 * @param {boolean} immediate - Fetch immediately (default: true)
 * @returns {object} - { events, pagination, loading, error, refetch }
 */
export const useEvents = (params = {}, immediate = true) => {
  const [events, setEvents] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState(null);

  const fetchEvents = async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await getAllEvents(params);
      setEvents(result.data || []);
      setPagination(result.pagination || null);
      return result;
    } catch (err) {
      setError(err);
      setEvents([]);
      setPagination(null);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (immediate) {
      fetchEvents();
    }
  }, [JSON.stringify(params), immediate]);

  return {
    events,
    pagination,
    loading,
    error,
    refetch: fetchEvents,
  };
};

/**
 * useSingleEvent Hook
 * Fetches single event by ID
 * @param {string} id - Event ID
 * @param {boolean} immediate - Fetch immediately (default: true)
 * @returns {object} - { event, loading, error, refetch }
 */
export const useSingleEvent = (id, immediate = true) => {
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(immediate && !!id);
  const [error, setError] = useState(null);

  const fetchEvent = async () => {
    if (!id) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await getEventById(id);
      setEvent(result);
      return result;
    } catch (err) {
      setError(err);
      setEvent(null);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (immediate && id) {
      fetchEvent();
    }
  }, [id, immediate]);

  return {
    event,
    loading,
    error,
    refetch: fetchEvent,
  };
};



