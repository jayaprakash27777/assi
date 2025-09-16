import { useState, useEffect } from 'react';
import { supabase, Loan } from '../lib/supabase';
import { useAuth } from './useAuth';

export const useLoans = (userId?: string) => {
  const { profile } = useAuth();
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const targetUserId = userId || profile?.id;

  useEffect(() => {
    if (!targetUserId) return;
    fetchLoans();
  }, [targetUserId]);

  const fetchLoans = async () => {
    if (!targetUserId) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('loans')
        .select(`
          *,
          copy:book_copies(
            *,
            book:books(*)
          ),
          user:profiles(*)
        `)
        .eq('user_id', targetUserId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setLoans(data || []);
      setError(null);
    } catch (err: any) {
      setError(err.message);
      setLoans([]);
    } finally {
      setLoading(false);
    }
  };

  const renewLoan = async (loanId: string) => {
    const loan = loans.find(l => l.id === loanId);
    if (!loan || loan.renewal_count >= loan.max_renewals) {
      throw new Error('Loan cannot be renewed');
    }

    const newDueDate = new Date(loan.due_date);
    newDueDate.setDate(newDueDate.getDate() + 14); // Extend by 14 days

    const { error } = await supabase
      .from('loans')
      .update({
        due_date: newDueDate.toISOString(),
        renewal_count: loan.renewal_count + 1,
        updated_at: new Date().toISOString(),
      })
      .eq('id', loanId);

    if (error) throw error;
    await fetchLoans();
  };

  return {
    loans,
    loading,
    error,
    refetch: fetchLoans,
    renewLoan,
  };
};