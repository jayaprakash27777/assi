import { useState, useEffect } from 'react';
import { supabase, Reservation } from '../lib/supabase';
import { useAuth } from './useAuth';

export const useReservations = (userId?: string) => {
  const { profile } = useAuth();
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const targetUserId = userId || profile?.id;

  useEffect(() => {
    if (!targetUserId) return;
    fetchReservations();
  }, [targetUserId]);

  const fetchReservations = async () => {
    if (!targetUserId) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('reservations')
        .select(`
          *,
          book:books(*),
          user:profiles(*)
        `)
        .eq('user_id', targetUserId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setReservations(data || []);
      setError(null);
    } catch (err: any) {
      setError(err.message);
      setReservations([]);
    } finally {
      setLoading(false);
    }
  };

  const createReservation = async (bookId: string) => {
    if (!profile) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('reservations')
      .insert([
        {
          book_id: bookId,
          user_id: profile.id,
          status: 'active',
          priority: 1,
          expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days
        },
      ])
      .select()
      .single();

    if (error) throw error;

    // Create notification
    await supabase
      .from('notifications')
      .insert([
        {
          user_id: profile.id,
          type: 'reservation_confirmed',
          title: 'Reservation Confirmed',
          message: 'Your book reservation has been confirmed.',
          related_id: data.id,
        },
      ]);

    await fetchReservations();
    return data;
  };

  const cancelReservation = async (reservationId: string) => {
    const { error } = await supabase
      .from('reservations')
      .update({
        status: 'cancelled',
        cancelled_at: new Date().toISOString(),
      })
      .eq('id', reservationId);

    if (error) throw error;
    await fetchReservations();
  };

  return {
    reservations,
    loading,
    error,
    refetch: fetchReservations,
    createReservation,
    cancelReservation,
  };
};