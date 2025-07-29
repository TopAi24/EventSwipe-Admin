import React, { useState, useEffect } from 'react';
import { UserProfile, Event } from '../../types/database';
import { X, User, MapPin, Calendar, Mail, FileText, Tag, Eye } from 'lucide-react';
import { useUsers } from '../../hooks/useUsers';
import { EventDetailModal } from '../Events/EventDetailModal';

interface UserDetailModalProps {
  user: UserProfile;
  onClose: () => void;
}

export const UserDetailModal: React.FC<UserDetailModalProps> = ({ user, onClose }) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'events'>('profile');
  const [userEvents, setUserEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const { getUserEvents } = useUsers();

  useEffect(() => {
    const fetchUserEvents = async () => {
      if (activeTab !== 'events') {
        console.log('Not on events tab, skipping fetch');
        return;
      }
      
      setLoading(true);
      console.log('Fetching events for user:', user.user_id);
      try {
        const events = await getUserEvents(user.user_id);
        console.log('Received events:', events);
        setUserEvents(events);
      } catch (error) {
        console.error('Error fetching user events:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserEvents();
  }, [activeTab, user.user_id, getUserEvents]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden">
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <h2 className="text-2xl font-bold text-gray-800">User Profile</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
            >
              <X className="h-6 w-6 text-gray-500" />
            </button>
          </div>

          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTab('profile')}
              className={`px-6 py-3 font-medium ${
                activeTab === 'profile'
                  ? 'text-primary-600 border-b-2 border-primary-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Profile Details
            </button>
            <button
              onClick={() => setActiveTab('events')}
              className={`px-6 py-3 font-medium ${
                activeTab === 'events'
                  ? 'text-primary-600 border-b-2 border-primary-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Created Events ({userEvents.length})
            </button>
          </div>

          <div className="p-6 overflow-y-auto max-h-[60vh]">
            {activeTab === 'profile' ? (
              <div className="space-y-6">
                <div className="flex items-start space-x-6">
                  {user.photo_url ? (
                    <img
                      src={user.photo_url}
                      alt={user.name || 'User'}
                      className="h-24 w-24 rounded-full object-cover"
                    />
                  ) : (
                    <div className="h-24 w-24 rounded-full bg-gray-200 flex items-center justify-center">
                      <User className="h-12 w-12 text-gray-400" />
                    </div>
                  )}
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-gray-800 mb-2">
                      {user.name || 'Anonymous User'}
                    </h3>
                    <div className="space-y-2 text-sm text-gray-600">
                      {user.email && (
                        <div className="flex items-center">
                          <Mail className="h-4 w-4 mr-2" />
                          {user.email}
                        </div>
                      )}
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
                    {user.is_new && (
                      <span className="inline-block mt-2 px-3 py-1 text-sm font-medium bg-green-100 text-green-800 rounded-full">
                        New User
                      </span>
                    )}
                  </div>
                </div>

                {user.bio && (
                  <div>
                    <h4 className="flex items-center text-lg font-semibold text-gray-800 mb-2">
                      <FileText className="h-5 w-5 mr-2" />
                      Bio
                    </h4>
                    <p className="text-gray-600 leading-relaxed">{user.bio}</p>
                  </div>
                )}

                {user.interests && user.interests.length > 0 && (
                  <div>
                    <h4 className="flex items-center text-lg font-semibold text-gray-800 mb-3">
                      <Tag className="h-5 w-5 mr-2" />
                      Interests
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {user.interests.map((interest, index) => (
                        <span
                          key={index}
                          className="inline-block px-3 py-1 text-sm font-medium bg-blue-100 text-blue-800 rounded-full"
                        >
                          {interest}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-6 pt-6 border-t border-gray-200">
                  <div>
                    <h4 className="text-lg font-semibold text-gray-800 mb-2">Account Details</h4>
                    <div className="space-y-2 text-sm">
                      <div>
                        <span className="text-gray-600">User ID: </span>
                        <span className="font-mono text-xs">{user.user_id}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Profile ID: </span>
                        <span className="font-mono text-xs">{user.id}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">City: </span>
                        {user.city || 'Not specified'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {loading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
                  </div>
                ) : userEvents.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    This user hasn't created any events yet.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {userEvents.map((event) => (
                      <div
                        key={event.id}
                        className="border rounded-lg p-4 hover:shadow-md transition-shadow duration-200"
                      >
                        <div className="flex items-start space-x-3">
                          {event.image_url ? (
                            <img
                              src={event.image_url}
                              alt={event.title}
                              className="h-12 w-12 rounded-lg object-cover flex-shrink-0"
                            />
                          ) : (
                            <div className="h-12 w-12 rounded-lg bg-gray-200 flex items-center justify-center flex-shrink-0">
                              <Calendar className="h-6 w-6 text-gray-400" />
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <h5 className="font-medium text-gray-800 truncate">{event.title}</h5>
                            <p className="text-sm text-gray-600 mb-2">
                              {event.event_date ? formatDate(event.event_date) : 'Date TBD'}
                            </p>
                            <div className="flex items-center justify-between">
                              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                event.event_status === 'upcoming' ? 'bg-blue-100 text-blue-800' :
                                event.event_status === 'ongoing' ? 'bg-green-100 text-green-800' :
                                event.event_status === 'completed' ? 'bg-gray-100 text-gray-800' :
                                'bg-red-100 text-red-800'
                              }`}>
                                {event.event_status}
                              </span>
                              <button
                                onClick={() => setSelectedEvent(event)}
                                className="text-primary-600 hover:text-primary-800 text-sm font-medium flex items-center"
                              >
                                <Eye className="h-4 w-4 mr-1" />
                                View
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {selectedEvent && (
        <EventDetailModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
        />
      )}
    </>
  );
};