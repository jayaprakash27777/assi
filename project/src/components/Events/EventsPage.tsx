import React, { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, Users, UserPlus, CheckCircle } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';

interface Event {
  id: string;
  title: string;
  description: string;
  event_date: string;
  location: string;
  max_participants: number;
  current_participants: number;
  is_public: boolean;
  registration_required: boolean;
  created_at: string;
}

const EventsPage = () => {
  const { user, profile } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [registeredEvents, setRegisteredEvents] = useState<string[]>([]);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    loadEvents();
    if (user) {
      loadUserRegistrations();
    }
  }, [user]);

  const loadEvents = async () => {
    if (!isSupabaseConfigured()) {
      setError('Database setup required. Please run the migration to create tables.');
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .eq('is_public', true)
        .gte('event_date', new Date().toISOString())
        .order('event_date', { ascending: true });

      if (error) throw error;
      setEvents(data || []);
    } catch (err: any) {
      console.error('Error loading events:', err);
      if (err.code === 'PGRST205' || err.message?.includes('Could not find the table')) {
        setError('Database setup required. Please run the migration to create the events table.');
      } else {
        setError('Failed to load events. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const loadUserRegistrations = async () => {
    if (!profile) return;

    if (!isSupabaseConfigured()) {
      return;
    }

    try {
      const { data, error } = await supabase
        .from('event_registrations')
        .select('event_id')
        .eq('user_id', profile.id);

      if (error) throw error;
      setRegisteredEvents(data?.map(reg => reg.event_id) || []);
    } catch (err: any) {
      console.error('Error loading registrations:', err);
    }
  };

  const registerForEvent = async (eventId: string) => {
    if (!profile) {
      alert('Please sign in to register for events');
      return;
    }

    try {
      const { error } = await supabase
        .from('event_registrations')
        .insert([{ event_id: eventId, user_id: profile.id }]);

      if (error) throw error;

      // Update current participants count
      const event = events.find(e => e.id === eventId);
      if (event) {
        await supabase
          .from('events')
          .update({ current_participants: event.current_participants + 1 })
          .eq('id', eventId);
      }

      setRegisteredEvents(prev => [...prev, eventId]);
      loadEvents(); // Refresh events to update participant count
      alert('Successfully registered for the event!');
    } catch (error: any) {
      alert(error.message || 'Failed to register for event');
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-2 border-blue-600 border-t-transparent"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Library Events & Workshops</h1>
            <p className="text-lg text-gray-600">Join our educational events and workshops to enhance your learning experience</p>
          </div>
          
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
            <div className="flex items-start space-x-3">
              <Calendar className="h-6 w-6 text-blue-600 mt-1" />
              <div>
                <h3 className="text-lg font-medium text-blue-900 mb-2">Database Setup Required</h3>
                <p className="text-blue-700 mb-4">{error}</p>
                <div className="text-sm text-blue-600">
                  <p className="font-medium mb-2">To set up the database:</p>
                  <ol className="list-decimal list-inside space-y-1 ml-4">
                    <li>Go to your Supabase Dashboard</li>
                    <li>Navigate to SQL Editor</li>
                    <li>Run the migration file to create tables</li>
                  </ol>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Library Events & Workshops</h1>
          <p className="text-lg text-gray-600">Join our educational events and workshops to enhance your learning experience</p>
        </div>

        {/* Events Grid */}
        {events.length === 0 ? (
          <div className="text-center py-12">
            <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No upcoming events</h3>
            <p className="text-gray-600">Check back later for new events and workshops.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => {
              const isRegistered = registeredEvents.includes(event.id);
              const isFull = event.max_participants && event.current_participants >= event.max_participants;
              const canRegister = user && event.registration_required && !isRegistered && !isFull;

              return (
                <div key={event.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow duration-200">
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <h3 className="text-lg font-semibold text-gray-900 line-clamp-2">
                        {event.title}
                      </h3>
                      {isRegistered && (
                        <div className="flex-shrink-0 ml-2">
                          <CheckCircle className="h-5 w-5 text-green-500" />
                        </div>
                      )}
                    </div>

                    <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                      {event.description}
                    </p>

                    <div className="space-y-2 mb-4">
                      <div className="flex items-center text-sm text-gray-500">
                        <Calendar className="h-4 w-4 mr-2" />
                        <span>{formatDate(event.event_date)}</span>
                      </div>
                      <div className="flex items-center text-sm text-gray-500">
                        <Clock className="h-4 w-4 mr-2" />
                        <span>{formatTime(event.event_date)}</span>
                      </div>
                      {event.location && (
                        <div className="flex items-center text-sm text-gray-500">
                          <MapPin className="h-4 w-4 mr-2" />
                          <span>{event.location}</span>
                        </div>
                      )}
                      {event.max_participants && (
                        <div className="flex items-center text-sm text-gray-500">
                          <Users className="h-4 w-4 mr-2" />
                          <span>
                            {event.current_participants} / {event.max_participants} participants
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between">
                      {event.registration_required ? (
                        <>
                          {!user ? (
                            <span className="text-sm text-gray-500">Sign in to register</span>
                          ) : isRegistered ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              Registered
                            </span>
                          ) : isFull ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                              Full
                            </span>
                          ) : (
                            <button
                              onClick={() => registerForEvent(event.id)}
                              className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors duration-200"
                            >
                              <UserPlus className="h-3 w-3 mr-1" />
                              Register
                            </button>
                          )}
                        </>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          Open Event
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default EventsPage;