import React from 'react';
import { useState, useMemo } from 'react';
import { useComments } from '../hooks/useComments';
import { CommentsTable } from '../components/Comments/CommentsTable';
import { StatsCards } from '../components/Dashboard/StatsCards';
import { Filter, Download, MessageSquare } from 'lucide-react';

interface CommentsPageProps {
  searchQuery: string;
}

export const CommentsPage: React.FC<CommentsPageProps> = ({ searchQuery }) => {
  const { comments, loading, error, deleteComment } = useComments();

  const filteredComments = useMemo(() => {
    if (!searchQuery) return comments;
    
    return comments.filter(comment =>
      comment.user_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      comment.comment.toLowerCase().includes(searchQuery.toLowerCase()) ||
      comment.events?.title?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [comments, searchQuery]);

  const handleDeleteComment = async (commentId: string) => {
    if (window.confirm('Are you sure you want to delete this comment?')) {
      await deleteComment(commentId);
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
        <p className="text-red-800">Error loading comments: {error}</p>
      </div>
    );
  }

  const totalLikes = filteredComments.reduce((sum, comment) => sum + comment.likes_count, 0);
  const totalDislikes = filteredComments.reduce((sum, comment) => sum + comment.dislikes_count, 0);
  const engagementRate = filteredComments.length > 0 ? ((totalLikes + totalDislikes) / filteredComments.length) : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Comments Management</h1>
          <p className="text-gray-600">Monitor and manage all event comments</p>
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
        totalEvents={filteredComments.length}
        totalUsers={totalLikes}
        totalReviews={totalDislikes}
        totalPayments={Math.round(engagementRate * 10) / 10}
      />

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <h2 className="text-lg font-semibold text-gray-800">All Comments</h2>
            <div className="flex items-center space-x-2">
              <MessageSquare className="h-5 w-5 text-blue-500" />
              <span className="text-sm font-medium text-gray-700">
                {engagementRate.toFixed(1)} avg engagement per comment
              </span>
            </div>
          </div>
          <div className="text-sm text-gray-600">
            Showing {filteredComments.length} comments
            {searchQuery && (
              <span className="ml-2 text-primary-600">
                (filtered from {comments.length} total)
              </span>
            )}
          </div>
        </div>
        <CommentsTable comments={filteredComments} onDeleteComment={handleDeleteComment} />
      </div>
    </div>
  );
};