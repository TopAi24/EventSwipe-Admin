import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export interface AnalyticsData {
  totalEvents: number;
  totalUsers: number;
  totalReviews: number;
  totalPayments: number;
  totalRevenue: number;
  eventsByStatus: { status: string; count: number }[];
  eventsByCategory: { category: string; count: number }[];
  recentActivity: any[];
  monthlyRevenue: { month: string; revenue: number }[];
  topEvents: { title: string; reviews: number; rating: number }[];
}

export const useAnalytics = () => {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);

      // Fetch basic counts
      const [eventsResult, usersResult, reviewsResult, paymentsResult] = await Promise.all([
        supabase.from('events').select('*', { count: 'exact' }),
        supabase.from('user_profiles').select('*', { count: 'exact' }),
        supabase.from('event_reviews').select('*', { count: 'exact' }),
        supabase.from('payments').select('*', { count: 'exact' })
      ]);

      // Fetch events by status
      const { data: eventsByStatus } = await supabase
        .from('events')
        .select('event_status')
        .not('event_status', 'is', null);

      // Fetch events by category
      const { data: eventsByCategory } = await supabase
        .from('events')
        .select('category')
        .not('category', 'is', null);

      // Fetch payments for revenue calculation
      const { data: paymentsData } = await supabase
        .from('payments')
        .select('amount, created_at, status')
        .eq('status', 'completed');

      // Fetch top events with reviews
      const { data: topEventsData } = await supabase
        .from('event_reviews')
        .select(`
          event_id,
          rating,
          events!inner(title)
        `);

      // Calculate total revenue
      const totalRevenue = paymentsData?.reduce((sum, payment) => sum + (payment.amount || 0), 0) || 0;

      // Process events by status
      const statusCounts = eventsByStatus?.reduce((acc: any, event) => {
        acc[event.event_status] = (acc[event.event_status] || 0) + 1;
        return acc;
      }, {}) || {};

      // Process events by category
      const categoryCounts = eventsByCategory?.reduce((acc: any, event) => {
        const category = event.category || 'Uncategorized';
        acc[category] = (acc[category] || 0) + 1;
        return acc;
      }, {}) || {};

      // Process top events
      const eventRatings = topEventsData?.reduce((acc: any, review) => {
        const eventId = review.event_id;
        if (!acc[eventId]) {
          acc[eventId] = {
            title: review.events.title,
            ratings: [],
            count: 0
          };
        }
        acc[eventId].ratings.push(review.rating);
        acc[eventId].count++;
        return acc;
      }, {}) || {};

      const topEvents = Object.values(eventRatings)
        .map((event: any) => ({
          title: event.title,
          reviews: event.count,
          rating: event.ratings.reduce((sum: number, rating: number) => sum + rating, 0) / event.ratings.length
        }))
        .sort((a: any, b: any) => b.reviews - a.reviews)
        .slice(0, 5);

      // Calculate monthly revenue (last 6 months)
      const monthlyRevenue = [];
      for (let i = 5; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
        const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);
        
        const monthPayments = paymentsData?.filter(payment => {
          const paymentDate = new Date(payment.created_at);
          return paymentDate >= monthStart && paymentDate <= monthEnd;
        }) || [];
        
        const monthRevenue = monthPayments.reduce((sum, payment) => sum + (payment.amount || 0), 0);
        
        monthlyRevenue.push({
          month: date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
          revenue: monthRevenue
        });
      }

      setAnalytics({
        totalEvents: eventsResult.count || 0,
        totalUsers: usersResult.count || 0,
        totalReviews: reviewsResult.count || 0,
        totalPayments: paymentsResult.count || 0,
        totalRevenue,
        eventsByStatus: Object.entries(statusCounts).map(([status, count]) => ({ status, count: count as number })),
        eventsByCategory: Object.entries(categoryCounts).map(([category, count]) => ({ category, count: count as number })),
        recentActivity: [],
        monthlyRevenue,
        topEvents: topEvents as any[]
      });

    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  return { analytics, loading, error, refetch: fetchAnalytics };
};