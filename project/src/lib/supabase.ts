import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Use placeholder values if environment variables are not set
const defaultUrl = 'https://placeholder.supabase.co';
const defaultKey = 'placeholder-key';

export const supabase = createClient(
  supabaseUrl || defaultUrl, 
  supabaseKey || defaultKey
);

// Check if we're using placeholder values
export const isSupabaseConfigured = () => {
  return supabaseUrl && 
         supabaseKey && 
         supabaseUrl !== defaultUrl && 
         supabaseKey !== defaultKey &&
         !supabaseUrl.includes('your-project') &&
         !supabaseKey.includes('your-anon-key');
};

// Types
export type UserRole = 
  | 'guest'
  | 'student' 
  | 'teacher'
  | 'staff'
  | 'admin'
  | 'super_admin'
  | 'alumni'
  | 'research_scholar'
  | 'parent';

export type BookStatus = 'available' | 'reserved' | 'checked_out' | 'maintenance' | 'lost';
export type ReservationStatus = 'active' | 'ready' | 'completed' | 'cancelled' | 'expired';
export type LoanStatus = 'active' | 'returned' | 'overdue' | 'lost';

export interface Profile {
  id: string;
  user_id: string;
  email: string;
  full_name: string;
  role: UserRole;
  student_id?: string;
  department?: string;
  phone?: string;
  address?: string;
  created_at: string;
  updated_at: string;
  last_active: string;
  is_active: boolean;
  preferences: Record<string, any>;
}

export interface Book {
  id: string;
  title: string;
  authors: string[];
  isbn?: string;
  publisher?: string;
  publication_year?: number;
  edition?: string;
  language: string;
  pages?: number;
  subjects: string[];
  description?: string;
  cover_image_url?: string;
  pdf_url?: string;
  call_number?: string;
  dewey_decimal?: string;
  total_copies: number;
  available_copies: number;
  popularity_score: number;
  average_rating: number;
  created_at: string;
  updated_at: string;
  created_by?: string;
  is_active: boolean;
}

export interface BookCopy {
  id: string;
  book_id: string;
  copy_number: number;
  barcode?: string;
  location?: string;
  condition: string;
  status: BookStatus;
  last_scanned_at?: string;
  last_scanned_by?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface Reservation {
  id: string;
  book_id: string;
  user_id: string;
  status: ReservationStatus;
  priority: number;
  reserved_at: string;
  expires_at?: string;
  fulfilled_at?: string;
  cancelled_at?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  book?: Book;
  user?: Profile;
}

export interface Loan {
  id: string;
  copy_id: string;
  user_id: string;
  reservation_id?: string;
  status: LoanStatus;
  issued_at: string;
  due_date: string;
  returned_at?: string;
  renewal_count: number;
  max_renewals: number;
  issued_by?: string;
  returned_to?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  copy?: BookCopy & { book?: Book };
  user?: Profile;
}

export interface Fine {
  id: string;
  loan_id: string;
  user_id: string;
  amount: number;
  reason?: string;
  status: 'pending' | 'paid' | 'waived';
  created_at: string;
  paid_at?: string;
  waived_at?: string;
  waived_by?: string;
  payment_reference?: string;
  notes?: string;
  loan?: Loan;
}

export interface Notification {
  id: string;
  user_id: string;
  type: 'reservation_confirmed' | 'book_ready' | 'due_reminder' | 'overdue' | 'returned' | 'fine_notice';
  title: string;
  message: string;
  is_read: boolean;
  email_sent: boolean;
  email_sent_at?: string;
  related_id?: string;
  metadata: Record<string, any>;
  created_at: string;
}

export interface Event {
  id: string;
  title: string;
  description?: string;
  event_date: string;
  location?: string;
  max_participants?: number;
  current_participants: number;
  organizer_id?: string;
  is_public: boolean;
  registration_required: boolean;
  created_at: string;
  updated_at: string;
}

export interface StudyRoom {
  id: string;
  name: string;
  capacity: number;
  equipment: string[];
  location?: string;
  is_active: boolean;
  created_at: string;
}