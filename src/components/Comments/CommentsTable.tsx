import React, { useState } from 'react';
import { EventComment } from '../../types/database';
import { User, Calendar, Trash2, ThumbsUp, ThumbsDown, MessageSquare } from 'lucide-react';

interface CommentsTableProps {
  comments: EventComment[];
  onDeleteComment: (commentId: string) => void;
}

export const CommentsTable: React.FC<CommentsTableProps> = ({ comments, onDeleteComment }) => {
  const [selectedComment, setSelectedComment] = useState<EventComment | null>(null);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <>
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Event
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  User
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Comment
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Engagement
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {comments.map((comment) => (
                <tr key={comment.id} className="hover:bg-gray-50 transition-colors duration-200">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {comment.events?.title || 'Unknown Event'}
                    </div>
                    <div className="text-sm text-gray-500">
                      Event Comment
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {comment.user_profile_image_url ? (
                        <img
                          className="h-10 w-10 rounded-full object-cover"
                          src={comment.user_profile_image_url}
                          alt={comment.user_name}
                        />
                      ) : (
                        <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                          <User className="h-5 w-5 text-gray-400" />
                        </div>
                      )}
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {comment.user_name}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="max-w-xs">
                      <p className="text-sm text-gray-900 line-clamp-2">
                        {comment.comment}
                      </p>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-4 text-sm">
                      <div className="flex items-center text-green-600">
                        <ThumbsUp className="h-4 w-4 mr-1" />
                        {comment.likes_count}
                      </div>
                      <div className="flex items-center text-red-600">
                        <ThumbsDown className="h-4 w-4 mr-1" />
                        {comment.dislikes_count}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-2 text-gray-400" />
                      {formatDate(comment.created_at)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setSelectedComment(comment)}
                        className="text-primary-600 hover:text-primary-900 p-1 rounded hover:bg-primary-50 transition-colors duration-200"
                        title="View Full Comment"
                      >
                        <MessageSquare className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => onDeleteComment(comment.id)}
                        className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50 transition-colors duration-200"
                        title="Delete Comment"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Comment Detail Modal */}
      {selectedComment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">Comment Details</h3>
              <button
                onClick={() => setSelectedComment(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                ×
              </button>
            </div>
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                {selectedComment.user_profile_image_url ? (
                  <img
                    className="h-12 w-12 rounded-full object-cover"
                    src={selectedComment.user_profile_image_url}
                    alt={selectedComment.user_name}
                  />
                ) : (
                  <div className="h-12 w-12 rounded-full bg-gray-200 flex items-center justify-center">
                    <User className="h-6 w-6 text-gray-400" />
                  </div>
                )}
                <div>
                  <h4 className="font-medium text-gray-800">{selectedComment.user_name}</h4>
                  <p className="text-sm text-gray-600">{formatDate(selectedComment.created_at)}</p>
                </div>
              </div>
              <div>
                <h5 className="font-medium text-gray-800 mb-2">Comment:</h5>
                <p className="text-gray-600 leading-relaxed">{selectedComment.comment}</p>
              </div>
              <div className="flex items-center space-x-6 pt-4 border-t border-gray-200">
                <div className="flex items-center text-green-600">
                  <ThumbsUp className="h-5 w-5 mr-2" />
                  <span className="font-medium">{selectedComment.likes_count} Likes</span>
                </div>
                <div className="flex items-center text-red-600">
                  <ThumbsDown className="h-5 w-5 mr-2" />
                  <span className="font-medium">{selectedComment.dislikes_count} Dislikes</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};