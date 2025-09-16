import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  BookOpen, 
  Clock, 
  AlertCircle, 
  Calendar, 
  TrendingUp,
  CheckCircle,
  XCircle,
  RefreshCw,
  Search,
  Bell
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useLoans } from '../../hooks/useLoans';
import { useReservations } from '../../hooks/useReservations';

const StudentDashboard = () => {
  const { profile } = useAuth();
  const { loans, loading: loansLoading, renewLoan } = useLoans();
  const { reservations, loading: reservationsLoading, cancelReservation } = useReservations();
  const [renewingLoanId, setRenewalingLoanId] = useState<string | null>(null);

  const activeLoans = loans.filter(loan => loan.status === 'active');
  const overdueLoans = activeLoans.filter(loan => new Date(loan.due_date) < new Date());
  const activeReservations = reservations.filter(res => res.status === 'active' || res.status === 'ready');

  const handleRenewLoan = async (loanId: string) => {
    setRenewalingLoanId(loanId);
    try {
      await renewLoan(loanId);
      alert('Book renewed successfully!');
    } catch (error: any) {
      alert(error.message || 'Failed to renew book');
    } finally {
      setRenewalingLoanId(null);
    }
  };

  const handleCancelReservation = async (reservationId: string) => {
    if (confirm('Are you sure you want to cancel this reservation?')) {
      try {
        await cancelReservation(reservationId);
        alert('Reservation cancelled successfully');
      } catch (error: any) {
        alert(error.message || 'Failed to cancel reservation');
      }
    }
  };

  const getDaysUntilDue = (dueDate: string) => {
    const due = new Date(dueDate);
    const today = new Date();
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getStatusColor = (daysUntilDue: number) => {
    if (daysUntilDue < 0) return 'red';
    if (daysUntilDue <= 2) return 'yellow';
    return 'green';
  };

  const stats = [
    {
      title: 'Active Loans',
      value: activeLoans.length,
      icon: BookOpen,
      color: 'blue',
      description: 'Currently borrowed',
    },
    {
      title: 'Overdue Items',
      value: overdueLoans.length,
      icon: AlertCircle,
      color: 'red',
      description: 'Needs attention',
    },
    {
      title: 'Reservations',
      value: activeReservations.length,
      icon: Clock,
      color: 'yellow',
      description: 'Waiting for pickup',
    },
    {
      title: 'Books Read',
      value: loans.filter(l => l.status === 'returned').length,
      icon: CheckCircle,
      color: 'green',
      description: 'This semester',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back, {profile?.full_name}!
          </h1>
          <p className="text-lg text-gray-600">Here's what's happening with your library account</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <div key={index} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center">
                <div className={`p-3 rounded-lg bg-${stat.color}-100 text-${stat.color}-600 mr-4`}>
                  <stat.icon className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  <p className="text-sm text-gray-600">{stat.title}</p>
                  <p className="text-xs text-gray-500">{stat.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link
              to="/catalog"
              className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:bg-blue-50 hover:border-blue-200 transition-all duration-200"
            >
              <Search className="h-5 w-5 text-blue-600" />
              <span className="font-medium text-gray-900">Browse Catalog</span>
            </Link>
            <Link
              to="/rooms"
              className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:bg-blue-50 hover:border-blue-200 transition-all duration-200"
            >
              <Calendar className="h-5 w-5 text-blue-600" />
              <span className="font-medium text-gray-900">Book Study Room</span>
            </Link>
            <Link
              to="/events"
              className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:bg-blue-50 hover:border-blue-200 transition-all duration-200"
            >
              <TrendingUp className="h-5 w-5 text-blue-600" />
              <span className="font-medium text-gray-900">View Events</span>
            </Link>
            <Link
              to="/notifications"
              className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:bg-blue-50 hover:border-blue-200 transition-all duration-200"
            >
              <Bell className="h-5 w-5 text-blue-600" />
              <span className="font-medium text-gray-900">Notifications</span>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Current Loans */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-xl font-semibold text-gray-900">Current Loans</h2>
              <p className="text-sm text-gray-600 mt-1">Books you currently have checked out</p>
            </div>
            <div className="p-6">
              {loansLoading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-600 border-t-transparent"></div>
                </div>
              ) : activeLoans.length === 0 ? (
                <div className="text-center py-8">
                  <BookOpen className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-600">No books currently checked out</p>
                  <Link
                    to="/catalog"
                    className="inline-flex items-center mt-3 text-blue-600 hover:text-blue-700 text-sm font-medium"
                  >
                    Browse catalog
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {activeLoans.map((loan) => {
                    const daysUntilDue = getDaysUntilDue(loan.due_date);
                    const statusColor = getStatusColor(daysUntilDue);
                    
                    return (
                      <div key={loan.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-900 mb-1">
                              {loan.copy?.book?.title}
                            </h3>
                            <p className="text-sm text-gray-600 mb-2">
                              {loan.copy?.book?.authors.join(', ')}
                            </p>
                            <div className="flex items-center space-x-4 text-sm">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-${statusColor}-100 text-${statusColor}-800`}>
                                {daysUntilDue < 0 ? `${Math.abs(daysUntilDue)} days overdue` : 
                                 daysUntilDue === 0 ? 'Due today' :
                                 `Due in ${daysUntilDue} days`}
                              </span>
                              <span className="text-gray-500">
                                Due: {new Date(loan.due_date).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                          {loan.renewal_count < loan.max_renewals && (
                            <button
                              onClick={() => handleRenewLoan(loan.id)}
                              disabled={renewingLoanId === loan.id}
                              className="flex items-center space-x-1 px-3 py-1.5 text-sm font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-md transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {renewingLoanId === loan.id ? (
                                <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                              ) : (
                                <RefreshCw className="h-4 w-4" />
                              )}
                              <span>Renew</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Reservations */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-xl font-semibold text-gray-900">Reservations</h2>
              <p className="text-sm text-gray-600 mt-1">Books you have reserved</p>
            </div>
            <div className="p-6">
              {reservationsLoading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-600 border-t-transparent"></div>
                </div>
              ) : activeReservations.length === 0 ? (
                <div className="text-center py-8">
                  <Clock className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-600">No active reservations</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {activeReservations.map((reservation) => (
                    <div key={reservation.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900 mb-1">
                            {reservation.book?.title}
                          </h3>
                          <p className="text-sm text-gray-600 mb-2">
                            {reservation.book?.authors.join(', ')}
                          </p>
                          <div className="flex items-center space-x-4 text-sm">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              reservation.status === 'ready' 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {reservation.status === 'ready' ? 'Ready for pickup' : 'In queue'}
                            </span>
                            <span className="text-gray-500">
                              Reserved: {new Date(reservation.reserved_at).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={() => handleCancelReservation(reservation.id)}
                          className="flex items-center space-x-1 px-3 py-1.5 text-sm font-medium text-red-600 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors duration-200"
                        >
                          <XCircle className="h-4 w-4" />
                          <span>Cancel</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;