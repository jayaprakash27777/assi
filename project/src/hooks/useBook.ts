import { useState, useEffect } from 'react';
import { supabase, Book, isSupabaseConfigured } from '../lib/supabase';

export const useBook = (bookId: string) => {
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!bookId) return;
    fetchBook();
  }, [bookId]);

  const fetchBook = async () => {
    // Check if Supabase is properly configured
    if (!isSupabaseConfigured()) {
      setError('Database not configured. Please connect to Supabase and set up the database schema.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('books')
        .select('*')
        .eq('id', bookId)
        .single();

      if (error) throw error;
      setBook(data);
      setError(null);
    } catch (err: any) {
      if (err.code === 'PGRST116' || err.message?.includes('relation "public.books" does not exist') || err.message?.includes('Could not find the table')) {
        setError('Database tables not found. Please run the database migration to create the required tables.');
      } else {
        setError(err.message);
      }
      setBook(null);
    } finally {
      setLoading(false);
    }
  };

  return { book, loading, error, refetch: fetchBook };
};