import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Search, 
  BookOpen, 
  Users, 
  Calendar, 
  Clock, 
  TrendingUp, 
  Award,
  ArrowRight,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const HomePage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const { user, profile } = useAuth();
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/catalog?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const stats = [
    { icon: BookOpen, label: 'Books Available', value: '50,000+', color: 'blue' },
    { icon: Users, label: 'Active Members', value: '12,000+', color: 'green' },
    { icon: Calendar, label: 'Events This Month', value: '15', color: 'purple' },
    { icon: TrendingUp, label: 'Books Borrowed', value: '2,500+', color: 'orange' },
  ];

  const quickActions = [
    {
      title: 'Browse Catalog',
      description: 'Search through our extensive collection',
      icon: BookOpen,
      href: '/catalog',
      color: 'blue',
    },
    {
      title: 'My Account',
      description: 'View loans, reservations, and profile',
      icon: Users,
      href: '/dashboard',
      color: 'green',
      requiresAuth: true,
    },
    {
      title: 'Study Rooms',
      description: 'Book a study room or workspace',
      icon: Clock,
      href: '/rooms',
      color: 'purple',
    },
    {
      title: 'Events',
      description: 'Library events and workshops',
      icon: Calendar,
      href: '/events',
      color: 'orange',
    },
  ];

  const featuredBooks = [
    {
      title: 'Machine Learning Foundations',
      authors: ['Dr. Alex Chen', 'Prof. Maya Patel'],
      cover: 'https://images.pexels.com/photos/546819/pexels-photo-546819.jpeg',
      status: 'Available',
    },
    {
      title: 'Modern Physics Concepts',
      authors: ['Dr. Sarah Wilson', 'Prof. David Brown'],
      cover: 'https://images.pexels.com/photos/256541/pexels-photo-256541.jpeg',
      status: 'Available',
    },
    {
      title: 'Digital Marketing Strategies',
      authors: ['Prof. Daniel Kim'],
      cover: 'https://images.pexels.com/photos/1181316/pexels-photo-1181316.jpeg',
      status: 'Available',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Hero Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <div className="mb-8">
            <div className="inline-flex items-center px-4 py-2 bg-blue-100 text-blue-800 rounded-full text-sm font-medium mb-6">
              <Award className="h-4 w-4 mr-2" />
              Welcome to University Library Management System
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
              Your Gateway to
              <span className="bg-gradient-to-r from-blue-600 to-indigo-700 bg-clip-text text-transparent"> Knowledge</span>
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
              Access thousands of books, digital resources, and study spaces. 
              Reserve books, join events, and manage your academic journey all in one place.
            </p>
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="max-w-2xl mx-auto mb-12">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="h-6 w-6 text-gray-400" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="block w-full pl-12 pr-32 py-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg shadow-lg"
                placeholder="Search books, authors, subjects..."
              />
              <button
                type="submit"
                className="absolute inset-y-0 right-0 px-6 bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-r-xl hover:from-blue-700 hover:to-indigo-800 transition-all duration-200 flex items-center space-x-2"
              >
                <Search className="h-5 w-5" />
                <span className="hidden sm:inline">Search</span>
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white/50">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, index) => (
              <div key={index} className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-300">
                <div className={`inline-flex items-center justify-center w-12 h-12 bg-${stat.color}-100 text-${stat.color}-600 rounded-lg mb-4`}>
                  <stat.icon className="h-6 w-6" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</h3>
                <p className="text-gray-600">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Quick Actions</h2>
            <p className="text-lg text-gray-600">Get started with these common tasks</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {quickActions.map((action, index) => {
              if (action.requiresAuth && !user) {
                return (
                  <Link
                    key={index}
                    to="/auth/login"
                    className="group bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border-2 border-transparent hover:border-blue-200"
                  >
                    <div className={`inline-flex items-center justify-center w-12 h-12 bg-${action.color}-100 text-${action.color}-600 rounded-lg mb-4 group-hover:scale-110 transition-transform duration-200`}>
                      <action.icon className="h-6 w-6" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{action.title}</h3>
                    <p className="text-gray-600 mb-4">{action.description}</p>
                    <div className="flex items-center text-blue-600 text-sm font-medium">
                      <span>Sign in required</span>
                      <ArrowRight className="h-4 w-4 ml-1 group-hover:translate-x-1 transition-transform duration-200" />
                    </div>
                  </Link>
                );
              }

              return (
                <Link
                  key={index}
                  to={action.href}
                  className="group bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border-2 border-transparent hover:border-blue-200"
                >
                  <div className={`inline-flex items-center justify-center w-12 h-12 bg-${action.color}-100 text-${action.color}-600 rounded-lg mb-4 group-hover:scale-110 transition-transform duration-200`}>
                    <action.icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{action.title}</h3>
                  <p className="text-gray-600 mb-4">{action.description}</p>
                  <div className="flex items-center text-blue-600 text-sm font-medium">
                    <span>Get started</span>
                    <ArrowRight className="h-4 w-4 ml-1 group-hover:translate-x-1 transition-transform duration-200" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Books */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white/50">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Featured Books</h2>
              <p className="text-lg text-gray-600">Recently added and popular titles</p>
            </div>
            <Link
              to="/catalog"
              className="flex items-center text-blue-600 hover:text-blue-700 font-medium transition-colors duration-200"
            >
              View all books
              <ChevronRight className="h-5 w-5 ml-1" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredBooks.map((book, index) => (
              <div key={index} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300">
                <div className="aspect-w-3 aspect-h-4 bg-gray-200">
                  <img
                    src={book.cover}
                    alt={book.title}
                    className="w-full h-48 object-cover"
                  />
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{book.title}</h3>
                  <p className="text-gray-600 mb-3">{book.authors.join(', ')}</p>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      {book.status}
                    </span>
                    <Link
                      to="/catalog"
                      className="text-blue-600 hover:text-blue-700 text-sm font-medium transition-colors duration-200"
                    >
                      View details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      {!user && (
        <section className="py-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-12 text-white">
              <h2 className="text-3xl font-bold mb-4">Join Our Library Community</h2>
              <p className="text-xl opacity-90 mb-8">
                Get access to exclusive resources, reserve books, and manage your academic journey
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  to="/auth/register"
                  className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors duration-200"
                >
                  Register Now
                </Link>
                <Link
                  to="/auth/login"
                  className="border border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white/10 transition-colors duration-200"
                >
                  Sign In
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default HomePage;