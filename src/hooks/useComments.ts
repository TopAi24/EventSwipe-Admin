import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { EventComment } from '../types/database';

export const useComments = () => {
  const [comments, setComments] = useState<EventComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchComments = async () => {
    try {
      setLoading(true);
      // First try with basic query
      let { data, error } = await supabase
        .from('event_comments')
        .select('*')
        .order('created_at', { ascending: false });

      // If successful, try to get event titles separately
      if (!error && data) {
        // Get unique event IDs
        const eventIds = [...new Set(data.map(comment => comment.event_id))];
        
        // Fetch event titles
        const { data: eventsData } = await supabase
          .from('events')
          .select('id, title')
          .in('id', eventIds);

        // Map event titles to comments
        if (eventsData) {
          const eventTitles = eventsData.reduce((acc, event) => {
            acc[event.id] = event.title;
            return acc;
          }, {} as Record<string, string>);

          data = data.map(comment => ({
            ...comment,
            events: { title: eventTitles[comment.event_id] || 'Unknown Event' }
          }));
        }
      }

      if (error) throw error;
      setComments(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const deleteComment = async (commentId: string) => {
    try {
      const { error } = await supabase
        .from('event_comments')
        .delete()
        .eq('id', commentId);

      if (error) throw error;
      setComments(comments.filter(comment => comment.id !== commentId));
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete comment');
      return false;
    }
  };

  useEffect(() => {
    fetchComments();
  }, []);

  return { comments, loading, error, refetch: fetchComments, deleteComment };
};