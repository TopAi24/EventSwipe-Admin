import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { EventReview } from '../types/database';

export const useEventReviews = (eventId?: string) => {
  const [reviews, setReviews] = useState<EventReview[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchReviews = async (id: string) => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('event_reviews')
        .select('*')
        .eq('event_id', id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setReviews(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (eventId) {
      fetchReviews(eventId);
    }
  }, [eventId]);

  return { reviews, loading, error, fetchReviews };
};