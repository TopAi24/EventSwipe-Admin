import React from 'react';
import { useState, useMemo } from 'react';
import { useReviews } from '../hooks/useReviews';
import { ReviewsTable } from '../components/Reviews/ReviewsTable';
import { StatsCards } from '../components/Dashboard/StatsCards';
import { Filter, Download, Star } from 'lucide-react';

interface ReviewsPageProps {
  searchQuery: string;
}

export const ReviewsPage: React.FC<ReviewsPageProps> = ({ searchQuery }) => {
  const { reviews, loading, error, deleteReview } = useReviews();

  const filteredReviews = useMemo(() => {
    if (!searchQuery) return reviews;
    
    return reviews.filter(review =>
      review.user_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      review.comment?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      review.rating.toString().includes(searchQuery) ||
      review.events?.title?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [reviews, searchQuery]);

  const handleDeleteReview = async (reviewId: string) => {
    if (window.confirm('Are you sure you want to delete this review?')) {
      await deleteReview(reviewId);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-800">Error loading reviews: {error}</p>
      </div>
    );
  }

  const averageRating = filteredReviews.length > 0 
    ? filteredReviews.reduce((sum, review) => sum + review.rating, 0) / filteredReviews.length 
    : 0;

  const fiveStarReviews = filteredReviews.filter(review => review.rating === 5).length;
  const reviewsWithComments = filteredReviews.filter(review => review.comment).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Reviews Management</h1>
          <p className="text-gray-600">Monitor and manage all event reviews</p>
        </div>
        <div className="flex items-center space-x-3">
          <button className="flex items-center px-4 py-2 text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200">
            <Filter className="h-4 w-4 mr-2" />
            Filter
          </button>
          <button className="flex items-center px-4 py-2 text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200">
            <Download className="h-4 w-4 mr-2" />
            Export
          </button>
        </div>
      </div>

      <StatsCards
        totalEvents={filteredReviews.length}
        totalUsers={Math.round(averageRating * 10) / 10}
        totalReviews={fiveStarReviews}
        totalPayments={reviewsWithComments}
      />

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <h2 className="text-lg font-semibold text-gray-800">All Reviews</h2>
            <div className="flex items-center space-x-2">
              <Star className="h-5 w-5 text-yellow-400 fill-current" />
              <span className="text-sm font-medium text-gray-700">
                {averageRating.toFixed(1)} average rating
              </span>
            </div>
          </div>
          <div className="text-sm text-gray-600">
            Showing {filteredReviews.length} reviews
            {searchQuery && (
              <span className="ml-2 text-primary-600">
                (filtered from {reviews.length} total)
              </span>
            )}
          </div>
        </div>
        <ReviewsTable reviews={filteredReviews} onDeleteReview={handleDeleteReview} />
      </div>
    </div>
  );
};