import React from 'react';
import { useState, useEffect, useMemo } from 'react';
import { useEvents } from '../hooks/useEvents';
import { useUsers } from '../hooks/useUsers';
import { EventTable } from '../components/Events/EventTable';
import { StatsCards } from '../components/Dashboard/StatsCards';
import { ArrowLeft, User, Calendar, MapPin } from 'lucide-react';

interface UserEventsPageProps {
  userId: string;
  onBack: () => void;
  searchQuery: string;
}

export const UserEventsPage: React.FC<UserEventsPageProps> = ({ userId, onBack, searchQuery }) => {
  const { events, loading: eventsLoading, error: eventsError, deleteEvent } = useEvents();
  const { users, loading: usersLoading } = useUsers();
  const [user, setUser] = useState<any>(null);

  // Find the user
  useEffect(() => {
    if (users.length > 0) {
      const foundUser = users.find(u => u.user_id === userId);
      setUser(foundUser);
    }
  }, [users, userId]);

  // Filter events created by this user
  const userEvents = useMemo(() => {
    return events.filter(event => event.user_id === userId);
  }, [events, userId]);

  // Filter events based on search query
  const filteredEvents = useMemo(() => {
    if (!searchQuery) return userEvents;
    
    return userEvents.filter(event =>
      event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.location?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.event_host?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [userEvents, searchQuery]);

  const handleDeleteEvent = async (eventId: string) => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      await deleteEvent(eventId);
    }
  };

  if (eventsLoading || usersLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (eventsError) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-800">Error loading events: {eventsError}</p>
      </div>
    );
  }

  const upcomingEvents = filteredEvents.filter(event => event.event_status === 'upcoming').length;
  const completedEvents = filteredEvents.filter(event => event.event_status === 'completed').length;
  const ongoingEvents = filteredEvents.filter(event => event.event_status === 'ongoing').length;
  const totalEvents = filteredEvents.length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={onBack}
            className="flex items-center px-4 py-2 text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Users
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Events by {user?.name || 'User'}
            </h1>
            <p className="text-gray-600">
              Manage events created by this user
            </p>
          </div>
        </div>
      </div>

      {/* User Info Card */}
      {user && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-4">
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
              <h3 className="text-xl font-semibold text-gray-800">
                {user.name || 'Anonymous User'}
              </h3>
              <p className="text-gray-600">{user.email || 'No email'}</p>
              <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                {user.location && (
                  <div className="flex items-center">
                    <MapPin className="h-4 w-4 mr-1" />
                    {user.location}
                  </div>
                )}
                <div className="flex items-center">
                  <Calendar className="h-4 w-4 mr-1" />
                  {totalEvents} events created
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <StatsCards
        totalEvents={totalEvents}
        totalUsers={upcomingEvents}
        totalReviews={completedEvents}
        totalPayments={ongoingEvents}
      />

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-800">
            User's Events
          </h2>
          <div className="text-sm text-gray-600">
            Showing {filteredEvents.length} events
            {searchQuery && (
              <span className="ml-2 text-primary-600">
                (filtered from {userEvents.length} total)
              </span>
            )}
          </div>
        </div>
        
        {filteredEvents.length === 0 ? (
          <div className="text-center py-12">
            <Calendar className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-800 mb-2">
              No Events Found
            </h3>
            <p className="text-gray-600">
              {searchQuery 
                ? 'No events match your search criteria.' 
                : 'This user hasn\'t created any events yet.'
              }
            </p>
          </div>
        ) : (
          <EventTable events={filteredEvents} onDeleteEvent={handleDeleteEvent} />
        )}
      </div>
    </div>
  );
};