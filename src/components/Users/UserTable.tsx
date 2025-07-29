import React, { useState } from 'react';
import { UserProfile } from '../../types/database';
import { User, MapPin, Calendar, Eye, FileText } from 'lucide-react';

interface UserTableProps {
  users: UserProfile[];
  onViewUserEvents?: (userId: string) => void;
}

export const UserTable: React.FC<UserTableProps> = ({ users, onViewUserEvents }) => {

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {users.map((user) => (
          <div
            key={user.id}
            className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow duration-200"
          >
            <div className="p-6">
              <div className="flex items-center space-x-4 mb-4">
                {user.photo_url ? (
                  <img
                    src={user.photo_url}
                    alt={user.name || 'User'}
                    className="h-16 w-16 rounded-full object-cover"
                  />
                ) : (
                  <div className="h-16 w-16 rounded-full bg-gray-200 flex items-center justify-center">
                    <User className="h-8 w-8 text-gray-400" />
                  </div>
                )}
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-800">
                    {user.name || 'Anonymous User'}
                  </h3>
                  <p className="text-sm text-gray-600">{user.email || 'No email'}</p>
                  {user.is_new && (
                    <span className="inline-block mt-1 px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                      New User
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-2 text-sm text-gray-600 mb-4">
                {user.location && (
                  <div className="flex items-center">
                    <MapPin className="h-4 w-4 mr-2" />
                    {user.location}
                  </div>
                )}
                <div className="flex items-center">
                  <Calendar className="h-4 w-4 mr-2" />
                  Joined {formatDate(user.created_at)}
                </div>
              </div>

              {user.bio && (
                <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                  {user.bio}
                </p>
              )}

              {user.interests && user.interests.length > 0 && (
                <div className="mb-4">
                  <div className="flex flex-wrap gap-1">
                    {user.interests.slice(0, 3).map((interest, index) => (
                      <span
                        key={index}
                        className="inline-block px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full"
                      >
                        {interest}
                      </span>
                    ))}
                    {user.interests.length > 3 && (
                      <span className="inline-block px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 rounded-full">
                        +{user.interests.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <button
                  onClick={() => onViewUserEvents?.(user.user_id)}
                  className="w-full flex items-center justify-center px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors duration-200"
                >
                  <FileText className="h-4 w-4 mr-2" />
                  View Created Events
                </button>
                <div className="text-xs text-gray-500 text-center">
                  User ID: {user.user_id.slice(0, 8)}...
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

    </>
  );
};