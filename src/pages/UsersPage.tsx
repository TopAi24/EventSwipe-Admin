import React from 'react';
import { useState, useMemo } from 'react';
import { useUsers } from '../hooks/useUsers';
import { UserTable } from '../components/Users/UserTable';
import { StatsCards } from '../components/Dashboard/StatsCards';
import { Filter, Download, UserPlus } from 'lucide-react';

interface UsersPageProps {
  searchQuery: string;
  onViewUserEvents?: (userId: string) => void;
}

export const UsersPage: React.FC<UsersPageProps> = ({ searchQuery, onViewUserEvents }) => {
  const { users, loading, error } = useUsers();

  const filteredUsers = useMemo(() => {
    if (!searchQuery) return users;
    
    return users.filter(user =>
      user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.bio?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.location?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.city?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.interests?.some(interest => 
        interest.toLowerCase().includes(searchQuery.toLowerCase())
      )
    );
  }, [users, searchQuery]);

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
        <p className="text-red-800">Error loading users: {error}</p>
      </div>
    );
  }

  const newUsers = filteredUsers.filter(user => user.is_new).length;
  const usersWithProfiles = filteredUsers.filter(user => user.bio || user.photo_url).length;
  const activeUsers = filteredUsers.filter(user => 
    new Date(user.created_at) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Users Management</h1>
          <p className="text-gray-600">Manage and monitor all users in your platform</p>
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
        totalEvents={filteredUsers.length}
        totalUsers={newUsers}
        totalReviews={usersWithProfiles}
        totalPayments={activeUsers}
      />

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-800">All Users</h2>
          <div className="text-sm text-gray-600">
            Showing {filteredUsers.length} users
            {searchQuery && (
              <span className="ml-2 text-primary-600">
                (filtered from {users.length} total)
              </span>
            )}
          </div>
        </div>
        <UserTable users={filteredUsers} onViewUserEvents={onViewUserEvents} />
      </div>
    </div>
  );
};