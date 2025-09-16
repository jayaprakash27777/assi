import React, { useState, useEffect } from 'react';
import { MapPin, Users, Wifi, Monitor, Printer, Calendar, Clock } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';

interface StudyRoom {
  id: string;
  name: string;
  capacity: number;
  equipment: string[];
  location: string;
  is_active: boolean;
  created_at: string;
}

const StudyRoomsPage = () => {
  const { user } = useAuth();
  const [rooms, setRooms] = useState<StudyRoom[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    loadRooms();
  }, []);

  const loadRooms = async () => {
    if (!isSupabaseConfigured()) {
      setError('Database setup required. Please connect to Supabase and run the migration to create tables.');
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('study_rooms')
        .select('*')
        .eq('is_active', true)
        .order('name', { ascending: true });

      if (error) throw error;
      setRooms(data || []);
    } catch (err: any) {
      console.error('Error loading study rooms:', err);
      if (err.code === 'PGRST116' || err.code === 'PGRST205' || 
          err.message?.includes('Could not find the table') ||
          err.message?.includes('relation') && err.message?.includes('does not exist')) {
        setError('Database setup required. Please run the migration to create the study_rooms table.');
      } else {
        setError('Failed to load study rooms. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const getEquipmentIcon = (equipment: string) => {
    switch (equipment.toLowerCase()) {
      case 'wifi':
        return <Wifi className="h-4 w-4" />;
      case 'projector':
      case 'smart tv':
        return <Monitor className="h-4 w-4" />;
      case 'printers':
      case 'scanners':
        return <Printer className="h-4 w-4" />;
      default:
        return <div className="h-4 w-4 bg-gray-300 rounded-full" />;
    }
  };

  const handleBookRoom = (roomId: string, roomName: string) => {
    if (!user) {
      alert('Please sign in to book study rooms');
      return;
    }
    
    // This would typically open a booking modal or navigate to a booking page
    alert(`Booking functionality for ${roomName} will be implemented soon!`);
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
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Study Rooms & Spaces</h1>
            <p className="text-lg text-gray-600">Book a quiet space for individual study or group collaboration</p>
          </div>
          
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
            <div className="flex items-start space-x-3">
              <MapPin className="h-6 w-6 text-blue-600 mt-1" />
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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Study Rooms & Spaces</h1>
          <p className="text-lg text-gray-600">Book a quiet space for individual study or group collaboration</p>
        </div>

        {/* Booking Info */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
          <div className="flex items-start space-x-3">
            <Calendar className="h-5 w-5 text-blue-600 mt-0.5" />
            <div>
              <h3 className="text-sm font-medium text-blue-900">Booking Information</h3>
              <p className="text-sm text-blue-700 mt-1">
                Study rooms can be booked for up to 4 hours per day. Please arrive within 15 minutes of your booking time or the room may be released to other users.
              </p>
            </div>
          </div>
        </div>

        {/* Rooms Grid */}
        {rooms.length === 0 ? (
          <div className="text-center py-12">
            <MapPin className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No study rooms available</h3>
            <p className="text-gray-600">Please check back later or contact library staff.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {rooms.map((room) => (
              <div key={room.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow duration-200">
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {room.name}
                    </h3>
                    <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      Available
                    </div>
                  </div>

                  <div className="space-y-3 mb-6">
                    <div className="flex items-center text-sm text-gray-600">
                      <Users className="h-4 w-4 mr-2 text-gray-400" />
                      <span>Capacity: {room.capacity} people</span>
                    </div>
                    
                    <div className="flex items-center text-sm text-gray-600">
                      <MapPin className="h-4 w-4 mr-2 text-gray-400" />
                      <span>{room.location}</span>
                    </div>

                    {room.equipment.length > 0 && (
                      <div>
                        <p className="text-sm font-medium text-gray-700 mb-2">Equipment & Amenities:</p>
                        <div className="flex flex-wrap gap-2">
                          {room.equipment.map((item, index) => (
                            <div
                              key={index}
                              className="inline-flex items-center space-x-1 px-2 py-1 bg-gray-100 rounded-md text-xs text-gray-700"
                            >
                              {getEquipmentIcon(item)}
                              <span>{item}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex space-x-3">
                    <button
                      onClick={() => handleBookRoom(room.id, room.name)}
                      className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200 text-sm font-medium"
                    >
                      Book Now
                    </button>
                    <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200 text-sm font-medium">
                      View Schedule
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Booking Guidelines */}
        <div className="mt-12 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Booking Guidelines</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-medium text-gray-900 mb-2">Booking Rules</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Maximum 4 hours per booking</li>
                <li>• Arrive within 15 minutes of booking time</li>
                <li>• Clean up after use</li>
                <li>• No food or drinks (water allowed)</li>
                <li>• Keep noise levels appropriate</li>
              </ul>
            </div>
            <div>
              <h3 className="font-medium text-gray-900 mb-2">Cancellation Policy</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Cancel at least 2 hours in advance</li>
                <li>• Late cancellations may result in booking restrictions</li>
                <li>• No-shows will be recorded</li>
                <li>• Contact library staff for assistance</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudyRoomsPage;