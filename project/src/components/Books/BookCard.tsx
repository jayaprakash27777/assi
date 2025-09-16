import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Users, Calendar, MapPin } from 'lucide-react';
import type { Book } from '../../lib/supabase';

interface BookCardProps {
  book: Book;
  showReserveButton?: boolean;
  onReserve?: (bookId: string) => void;
}

const BookCard = ({ book, showReserveButton = true, onReserve }: BookCardProps) => {
  const getAvailabilityStatus = () => {
    if (book.available_copies > 0) {
      return {
        status: 'Available',
        color: 'green',
        message: `${book.available_copies} of ${book.total_copies} available`,
      };
    } else if (book.total_copies > 0) {
      return {
        status: 'All checked out',
        color: 'yellow',
        message: 'Available for reservation',
      };
    } else {
      return {
        status: 'Not available',
        color: 'red',
        message: 'Currently unavailable',
      };
    }
  };

  const availability = getAvailabilityStatus();

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 border border-gray-100">
      <div className="aspect-w-3 aspect-h-4 bg-gradient-to-br from-blue-50 to-indigo-50">
        {book.cover_image_url ? (
          <img
            src={book.cover_image_url}
            alt={book.title}
            className="w-full h-48 object-cover"
          />
        ) : (
          <div className="w-full h-48 flex items-center justify-center">
            <BookOpen className="h-16 w-16 text-blue-300" />
          </div>
        )}
      </div>
      
      <div className="p-6">
        <div className="mb-3">
          <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-${availability.color}-100 text-${availability.color}-800 mb-2`}>
            {availability.status}
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-1 line-clamp-2">
            {book.title}
          </h3>
          <p className="text-gray-600 text-sm mb-2">
            {book.authors.join(', ')}
          </p>
          <p className="text-xs text-gray-500 mb-2">{availability.message}</p>
        </div>

        <div className="space-y-2 mb-4">
          {book.publication_year && (
            <div className="flex items-center text-xs text-gray-500">
              <Calendar className="h-3 w-3 mr-1" />
              <span>{book.publication_year}</span>
            </div>
          )}
          
          {book.publisher && (
            <div className="flex items-center text-xs text-gray-500">
              <Users className="h-3 w-3 mr-1" />
              <span>{book.publisher}</span>
            </div>
          )}
          
          {book.call_number && (
            <div className="flex items-center text-xs text-gray-500">
              <MapPin className="h-3 w-3 mr-1" />
              <span>Call #: {book.call_number}</span>
            </div>
          )}
        </div>

        {book.subjects.length > 0 && (
          <div className="mb-4">
            <div className="flex flex-wrap gap-1">
              {book.subjects.slice(0, 3).map((subject, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-700"
                >
                  {subject}
                </span>
              ))}
              {book.subjects.length > 3 && (
                <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-700">
                  +{book.subjects.length - 3}
                </span>
              )}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between">
          <Link
            to={`/books/${book.id}`}
            className="text-blue-600 hover:text-blue-700 text-sm font-medium transition-colors duration-200"
          >
            View Details
          </Link>
          
          {showReserveButton && onReserve && book.available_copies === 0 && (
            <button
              onClick={() => onReserve(book.id)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-md text-sm font-medium transition-colors duration-200"
            >
              Reserve
            </button>
          )}
          
          {showReserveButton && book.available_copies > 0 && (
            <span className="text-green-600 text-sm font-medium">Available Now</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookCard;