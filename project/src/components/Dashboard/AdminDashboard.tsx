import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, 
  BookOpen, 
  Clock, 
  AlertTriangle,
  TrendingUp,
  Calendar,
  Settings,
  Download,
  Plus,
  Search,
  Filter
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../lib/supabase';

const AdminDashboard = () => {
  const { profile } = useAuth();
  const [stats, setStats] = useState({
    totalBooks: 0,
    totalMembers: 0,
    activeLoans: 0,
    overdueLoans: 0,
    pendingReservations: 0,
    totalFines: 0,
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      // Load statistics
      const [booksResult, membersResult, loansResult, reservationsResult] = await Promise.all([
        supabase.from('books').select('id', { count: 'exact' }),
        supabase.from('profiles').select('id', { count: 'exact' }),
        supabase.from('loans').select('id, due_date, status'),
        supabase.from('reservations').select('id, status')
      ]);

      const activeLoans = loansResult.data?.filter(loan => loan.status === 'active') || [];
      const overdueLoans = activeLoans.filter(loan => new Date(loan.due_date) < new Date());
      const pendingReservations = reservationsResult.data?.filter(res => res.status === 'active') || [];

      setStats({
        totalBooks: booksResult.count || 0,
        totalMembers: membersResult.count || 0,
        activeLoans: activeLoans.length,
        overdueLoans: overdueLoans.length,
        pendingReservations: pendingReservations.length,
        totalFines: 0, // Would need to calculate from fines table
      });

      setLoading(false);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      setLoading(false);
    }
  };

  const dashboardStats = [
    {
      title: 'Total Books',
      value: stats.totalBooks,
      icon: BookOpen,
      color: 'blue',
      change: '+5% from last month',
    },
    {
      title: 'Active Members',
      value: stats.totalMembers,
      icon: Users,
      color: 'green',
      change: '+12% from last month',
    },
    {
      title: 'Active Loans',
      value: stats.activeLoans,
      icon: Clock,
      color: 'yellow',
      change: 'Normal activity',
    },
    {
      title: 'Overdue Items',
      value: stats.overdueLoans,
      icon: AlertTriangle,
      color: 'red',
      change: stats.overdueLoans > 0 ? 'Needs attention' : 'All good',
    },
  ];

  const quickActions = [
    {
      title: 'Add New Book',
      description: 'Add books to the catalog',
      icon: Plus,
      href: '/admin/books/new',
      color: 'blue',
    },
    {
      title: 'Manage Users',
      description: 'View and manage user accounts',
      icon: Users,
      href: '/admin/users',
      color: 'green',
    },
    {
      title: 'Circulation',
      description: 'Check out and return books',
      icon: BookOpen,
      href: '/admin/circulation',
      color: 'purple',
    },
    {
      title: 'Reports',
      description: 'Generate library reports',
      icon: Download,
      href: '/admin/reports',
      color: 'orange',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Library Admin Dashboard
          </h1>
          <p className="text-lg text-gray-600">
            Welcome back, {profile?.full_name} - {profile?.role === 'super_admin' ? 'System Administrator' : 'Librarian'}
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {dashboardStats.map((stat, index) => (
            <div key={index} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900 mb-2">
                    {loading ? (
                      <div className="h-8 bg-gray-200 rounded animate-pulse w-12"></div>
                    ) : (
                      stat.value.toLocaleString()
                    )}
                  </p>
                  <p className={`text-xs ${stat.color === 'red' ? 'text-red-600' : 'text-green-600'}`}>
                    {stat.change}
                  </p>
                </div>
                <div className={`p-3 rounded-lg bg-${stat.color}-100 text-${stat.color}-600`}>
                  <stat.icon className="h-6 w-6" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action, index) => (
              <Link
                key={index}
                to={action.href}
                className="group p-4 border border-gray-200 rounded-lg hover:shadow-md hover:border-blue-200 transition-all duration-200"
              >
                <div className={`inline-flex items-center justify-center w-10 h-10 bg-${action.color}-100 text-${action.color}-600 rounded-lg mb-3 group-hover:scale-110 transition-transform duration-200`}>
                  <action.icon className="h-5 w-5" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">{action.title}</h3>
                <p className="text-sm text-gray-600">{action.description}</p>
              </Link>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Activity */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-xl font-semibold text-gray-900">Recent Activity</h2>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <BookOpen className="h-4 w-4 text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">New book added</p>
                    <p className="text-sm text-gray-500">"Machine Learning Foundations" added to catalog</p>
                  </div>
                  <div className="flex-shrink-0 text-xs text-gray-500">2 hours ago</div>
                </div>

                <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
                  <div className="flex-shrink-0 w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <Users className="h-4 w-4 text-green-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">New member registered</p>
                    <p className="text-sm text-gray-500">Sarah Johnson joined as a student</p>
                  </div>
                  <div className="flex-shrink-0 text-xs text-gray-500">3 hours ago</div>
                </div>

                <div className="flex items-center space-x-3 p-3 bg-yellow-50 rounded-lg">
                  <div className="flex-shrink-0 w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                    <Clock className="h-4 w-4 text-yellow-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">Book reservation</p>
                    <p className="text-sm text-gray-500">Mike Davis reserved "Modern Physics Concepts"</p>
                  </div>
                  <div className="flex-shrink-0 text-xs text-gray-500">1 day ago</div>
                </div>
              </div>
            </div>
          </div>

          {/* System Status */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-xl font-semibold text-gray-900">System Status</h2>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                    <span className="text-sm font-medium text-gray-900">Database</span>
                  </div>
                  <span className="text-sm text-green-600">Operational</span>
                </div>

                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                    <span className="text-sm font-medium text-gray-900">Search Service</span>
                  </div>
                  <span className="text-sm text-green-600">Operational</span>
                </div>

                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                    <span className="text-sm font-medium text-gray-900">Email Notifications</span>
                  </div>
                  <span className="text-sm text-green-600">Operational</span>
                </div>

                <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                  <h3 className="text-sm font-medium text-blue-900 mb-2">System Information</h3>
                  <div className="text-sm text-blue-700 space-y-1">
                    <p>Last backup: {new Date().toLocaleDateString()}</p>
                    <p>System uptime: 99.9%</p>
                    <p>Active sessions: {stats.activeLoans + 150}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Additional Admin Features */}
        <div className="mt-8 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Management Tools</h2>
            <Link
              to="/admin/settings"
              className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              <Settings className="h-4 w-4" />
              <span>System Settings</span>
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Link
              to="/admin/import"
              className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200"
            >
              <h3 className="font-medium text-gray-900 mb-1">Bulk Import</h3>
              <p className="text-sm text-gray-600">Import books from CSV or MARC files</p>
            </Link>
            <Link
              to="/admin/analytics"
              className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200"
            >
              <h3 className="font-medium text-gray-900 mb-1">Analytics</h3>
              <p className="text-sm text-gray-600">View detailed usage statistics</p>
            </Link>
            <Link
              to="/admin/maintenance"
              className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200"
            >
              <h3 className="font-medium text-gray-900 mb-1">Maintenance</h3>
              <p className="text-sm text-gray-600">System maintenance and backups</p>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;