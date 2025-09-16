import { useState, useEffect } from 'react';
import { supabase, Book, isSupabaseConfigured } from '../lib/supabase';

export const useBooks = (searchQuery: string = '', filters: any = {}) => {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBooks = async () => {
      if (!isSupabaseConfigured()) {
        setError('Database setup required. Please connect to Supabase and run the migration to create tables.');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError('');

      try {
        let query = supabase
          .from('books')
          .select('*')
          .eq('is_active', true);

        // Apply search
        if (searchQuery) {
          query = query.or(`title.ilike.%${searchQuery}%,authors.cs.{${searchQuery}},subjects.cs.{${searchQuery}}`);
        }

        // Apply filters
        if (filters.subject) {
          query = query.contains('subjects', [filters.subject]);
        }
        if (filters.language) {
          query = query.eq('language', filters.language);
        }
        if (filters.availability === 'available') {
          query = query.gt('available_copies', 0);
        }
        if (filters.year) {
          query = query.eq('publication_year', filters.year);
        }

        // Apply sorting
        const sortBy = filters.sortBy || 'title';
        const sortOrder = filters.sortOrder || 'asc';
        query = query.order(sortBy, { ascending: sortOrder === 'asc' });

        const { data, error } = await query;
        if (error) throw error;

        setBooks(data || []);
      } catch (err: any) {
        console.error('Error fetching books:', err);
        if (err.code === 'PGRST116' || err.code === 'PGRST205' || 
            err.message?.includes('Could not find the table') ||
            err.message?.includes('relation') && err.message?.includes('does not exist')) {
          setError('Database tables not found. Please run the migration to create tables.');
        } else {
          setError('Failed to fetch books. Please try again.');
        }
        setBooks([]);
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, [searchQuery, filters]);

  const fetchBooks = async () => {
    // Check if Supabase is properly configured
    if (!isSupabaseConfigured()) {
      setError('Database tables not found. Please run the database migration to create the required tables.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      
      // Test if tables exist by making a simple query
      const { data, error } = await supabase
        .from('books')
        .select('count', { count: 'exact', head: true })
        .limit(1);

      if (error) {
        if (error.code === 'PGRST116' || error.message?.includes('Could not find the table') || error.message?.includes('relation "public.books" does not exist')) {
          throw new Error('Database tables not found. Please run the database migration to create the required tables.');
        }
        throw error;
      }

      // If tables exist, proceed with actual query
      let query = supabase
        .from('books')
        .select('*')
        .eq('is_active', true);

      // Apply search
      if (searchQuery) {
        query = query.or(`title.ilike.%${searchQuery}%,authors.cs.{${searchQuery}},subjects.cs.{${searchQuery}}`);
      }

      // Apply filters
      if (filters.subject) {
        query = query.contains('subjects', [filters.subject]);
      }
      if (filters.language) {
        query = query.eq('language', filters.language);
      }
      if (filters.availability === 'available') {
        query = query.gt('available_copies', 0);
      }
      if (filters.year) {
        query = query.eq('publication_year', filters.year);
      }

      // Apply sorting
      const sortBy = filters.sortBy || 'title';
      const sortOrder = filters.sortOrder || 'asc';
      query = query.order(sortBy, { ascending: sortOrder === 'asc' });

      const { data: booksData, error: booksError } = await query;

      if (booksError) throw booksError;
      setBooks(booksData || []);
      setError(null);
    } catch (err: any) {
      if (err.code === 'PGRST116' || err.code === 'PGRST205' || err.message?.includes('Could not find the table') || err.message?.includes('relation "public.books" does not exist') || err.message?.includes('Database tables not found')) {
        setError('Database tables not found. Please run the database migration to create the required tables.');
      } else {
        setError(err.message);
      }
      setBooks([]);
    } finally {
      setLoading(false);
    }
  };

  return { books, loading, error, refetch: fetchBooks };
};

export const useBook = (bookId: string) => {
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!bookId) return;
    fetchBook();
  }, [bookId]);

  const fetchBook = async () => {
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
      setError(err.message);
      setBook(null);
    } finally {
      setLoading(false);
    }
  };

  return { book, loading, error, refetch: fetchBook };
};