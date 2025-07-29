import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { EventReview } from '../types/database';

export const useReviews = () => {
  const [reviews, setReviews] = useState<EventReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      // First try with join, if it fails, try without join
      let { data, error } = await supabase
        .from('event_reviews')
        .select('*')
        .order('created_at', { ascending: false });

      // If successful, try to get event titles separately
      if (!error && data) {
        // Get unique event IDs
        const eventIds = [...new Set(data.map(review => review.event_id))];
        
        // Fetch event titles
        const { data: eventsData } = await supabase
          .from('events')
          .select('id, title')
          .in('id', eventIds);

        // Map event titles to reviews
        if (eventsData) {
          const eventTitles = eventsData.reduce((acc, event) => {
            acc[event.id] = event.title;
            return acc;
          }, {} as Record<string, string>);

          data = data.map(review => ({
            ...review,
            events: { title: eventTitles[review.event_id] || 'Unknown Event' }
          }));
        }
      }

      if (error) throw error;
      setReviews(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const deleteReview = async (reviewId: string) => {
    try {
      const { error } = await supabase
        .from('event_reviews')
        .delete()
        .eq('id', reviewId);

      if (error) throw error;
      setReviews(reviews.filter(review => review.id !== reviewId));
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete review');
      return false;
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  return { reviews, loading, error, refetch: fetchReviews, deleteReview };
};