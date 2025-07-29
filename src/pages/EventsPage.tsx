import React from 'react';
import { useState, useMemo } from 'react';
import { useEvents } from '../hooks/useEvents';
import { EventTable } from '../components/Events/EventTable';
import { StatsCards } from '../components/Dashboard/StatsCards';
import { Plus, Filter, Download } from 'lucide-react';

interface EventsPageProps {
  searchQuery: string;
}

export const EventsPage: React.FC<EventsPageProps> = ({ searchQuery }) => {
  const { events, loading, error, deleteEvent } = useEvents();

  const filteredEvents = useMemo(() => {
    if (!searchQuery) return events;
    
    return events.filter(event =>
      event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.location?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.event_host?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [events, searchQuery]);

  const handleDeleteEvent = async (eventId: string) => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      await deleteEvent(eventId);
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
        <p className="text-red-800">Error loading events: {error}</p>
      </div>
    );
  }

  const upcomingEvents = filteredEvents.filter(event => event.event_status === 'upcoming').length;
  const completedEvents = filteredEvents.filter(event => event.event_status === 'completed').length;
  const ongoingEvents = filteredEvents.filter(event => event.event_status === 'ongoing').length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Events Management</h1>
          <p className="text-gray-600">Manage and monitor all events in your platform</p>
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
        totalEvents={filteredEvents.length}
        totalUsers={upcomingEvents}
        totalReviews={completedEvents}
        totalPayments={ongoingEvents}
      />

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-800">All Events</h2>
          <div className="text-sm text-gray-600">
            Showing {filteredEvents.length} events
            {searchQuery && (
              <span className="ml-2 text-primary-600">
                (filtered from {events.length} total)
              </span>
            )}
          </div>
        </div>
        <EventTable events={filteredEvents} onDeleteEvent={handleDeleteEvent} />
      </div>
    </div>
  );
};