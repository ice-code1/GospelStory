import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';
import { BookOpen, Coins, Eye } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function BookCard({ book, variant = 'default' }) {
  const getBookTypeLabel = () => {
    switch (book.book_type) {
      case 'fully_free':
        return { label: 'Free', className: 'bg-emerald-100 text-emerald-700' };
      case 'partially_paid':
        return { label: `${book.free_chapters} Free`, className: 'bg-amber-100 text-amber-700' };
      case 'fully_paid':
        return { label: 'Premium', className: 'bg-purple-100 text-purple-700' };
      default:
        return null;
    }
  };

  const bookType = getBookTypeLabel();

  if (variant === 'featured') {
    return (
      <Link 
        to={createPageUrl('BookDetail') + `?id=${book.id}`}
        className="group block"
      >
        <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-stone-200 shadow-lg group-hover:shadow-xl transition-all duration-300">
          {book.cover_image ? (
            <img 
              src={book.cover_image} 
              alt={book.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-stone-300 to-stone-400">
              <BookOpen className="w-16 h-16 text-stone-500" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
            {bookType && (
              <Badge className={`${bookType.className} mb-2`}>
                {bookType.label}
              </Badge>
            )}
            <h3 className="font-serif text-xl font-medium mb-1 line-clamp-2">{book.title}</h3>
            <p className="text-white/80 text-sm">{book.author_name}</p>
            <div className="flex items-center gap-4 mt-3 text-white/60 text-xs">
              <span className="flex items-center gap-1">
                <BookOpen className="w-3 h-3" />
                {book.published_chapters || 0} chapters
              </span>
              <span className="flex items-center gap-1">
                <Eye className="w-3 h-3" />
                {book.total_reads?.toLocaleString() || 0}
              </span>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link 
      to={createPageUrl('BookDetail') + `?id=${book.id}`}
      className="group block"
    >
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-stone-200 shadow-sm group-hover:shadow-md transition-all duration-300">
        {book.cover_image ? (
          <img 
            src={book.cover_image} 
            alt={book.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-stone-200 to-stone-300">
            <BookOpen className="w-10 h-10 text-stone-400" />
          </div>
        )}
        {bookType && (
          <div className="absolute top-2 right-2">
            <Badge className={`${bookType.className} text-xs`}>
              {bookType.label}
            </Badge>
          </div>
        )}
      </div>
      <div className="mt-3">
        <h3 className="font-medium text-stone-800 line-clamp-2 group-hover:text-stone-900 transition-colors">
          {book.title}
        </h3>
        <p className="text-sm text-stone-500 mt-1">{book.author_name}</p>
        <div className="flex items-center gap-3 mt-2 text-stone-400 text-xs">
          <span className="flex items-center gap-1">
            <BookOpen className="w-3 h-3" />
            {book.published_chapters || 0}
          </span>
          {book.price_per_chapter > 0 && (
            <span className="flex items-center gap-1">
              <Coins className="w-3 h-3" />
              {book.price_per_chapter}/ch
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}