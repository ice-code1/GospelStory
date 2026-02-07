import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { createPageUrl } from '../utils';
import BookCard from '../components/books/BookCard';
import BookGrid from '../components/books/BookGrid';
import CategoryFilter from '../components/common/CategoryFilter';
import { Button } from '@/components/ui/button';
import SignInButton from '@/components/SignInButton';
import { ArrowRight, BookOpen, Sparkles, TrendingUp, Clock } from 'lucide-react';


async function fetchBooks(queryBuilder) {
  const { data, error } = await queryBuilder;
  if (error) throw error;
  return data ?? [];
}

export default function Home() {
  const [selectedCategory, setSelectedCategory] = useState('all');

  

  const { data: featuredBooks = [], isLoading: loadingFeatured } = useQuery({
    queryKey: ['featuredBooks'],
    queryFn: () =>
      fetchBooks(
        supabase
          .from('books')
          .select('*')
          .eq('status', 'published')
          .eq('is_featured', true)
          .order('total_reads', { ascending: false })
          .limit(6)
      ),
  });

   const { data: popularBooks = [], isLoading: loadingPopular } = useQuery({
      queryKey: ['popularBooks'],
      queryFn: () =>
        fetchBooks(
          supabase
            .from('books')
            .select('*')
            .eq('status', 'published')
            .order('total_reads', { ascending: false })
            .limit(10)
        ),
    });

  const { data: newBooks = [], isLoading: loadingNew } = useQuery({
    queryKey: ['newBooks'],
    queryFn: () =>
      fetchBooks(
        supabase
          .from('books')
          .select('*')
          .eq('status', 'published')
          .order('published_date', { ascending: false })
          .limit(10)
      ),
  });

   const { data: freeBooks = [], isLoading: loadingFree } = useQuery({
    queryKey: ['freeBooks'],
    queryFn: () =>
      fetchBooks(
        supabase
          .from('books')
          .select('*')
          .eq('status', 'published')
          .eq('book_type', 'fully_free')
          .order('total_reads', { ascending: false })
          .limit(10)
      ),
  });

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-stone-100 via-amber-50/30 to-stone-100 py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-medium text-stone-800 mb-6">
              Stories that nourish <br className="hidden sm:block" />
              <span className="text-stone-600">your soul</span>
            </h1>
            <p className="text-lg text-stone-600 mb-8 max-w-xl mx-auto">
              Discover faith-inspired novels, devotionals, and inspirational books from authors who write with purpose.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to={createPageUrl('Browse')}>
                <Button size="lg" className="bg-stone-800 hover:bg-stone-900 text-white px-8 w-full sm:w-auto">
                  Start Reading
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link to={createPageUrl('BecomeAuthor')}>
                <Button size="lg" variant="outline" className="border-stone-300 w-full sm:w-auto">
                  Become an Author
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Books */}
      {featuredBooks.length > 0 && (
        <section className="py-12 md:py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex items-center gap-3 mb-8">
              <Sparkles className="w-5 h-5 text-amber-500" />
              <h2 className="font-serif text-2xl font-medium text-stone-800">Featured Books</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredBooks.slice(0, 3).map((book) => (
                <BookCard key={book.id} book={book} variant="featured" />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Category Browse */}
      <section className="py-12 md:py-16 bg-stone-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <TrendingUp className="w-5 h-5 text-stone-500" />
              <h2 className="font-serif text-2xl font-medium text-stone-800">Popular Now</h2>
            </div>
            <Link to={createPageUrl('Browse')} className="text-sm text-stone-600 hover:text-stone-900 flex items-center gap-1">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <BookGrid books={popularBooks} isLoading={loadingPopular} columns={5} />
        </div>
      </section>

      {/* New Releases */}
      <section className="py-12 md:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-stone-500" />
              <h2 className="font-serif text-2xl font-medium text-stone-800">New Releases</h2>
            </div>
            <Link to={createPageUrl('Browse') + '?sort=new'} className="text-sm text-stone-600 hover:text-stone-900 flex items-center gap-1">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <BookGrid books={newBooks} isLoading={loadingNew} columns={5} />
        </div>
      </section>

      {/* Free Books */}
      {freeBooks.length > 0 && (
        <section className="py-12 md:py-16 bg-emerald-50/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <BookOpen className="w-5 h-5 text-emerald-600" />
                <h2 className="font-serif text-2xl font-medium text-stone-800">Free to Read</h2>
              </div>
              <Link to={createPageUrl('Browse') + '?type=fully_free'} className="text-sm text-stone-600 hover:text-stone-900 flex items-center gap-1">
                View All <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <BookGrid books={freeBooks} isLoading={loadingFree} columns={5} />
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="py-16 md:py-24 bg-stone-800 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="font-serif text-3xl md:text-4xl font-medium mb-6">
            Share your faith through stories
          </h2>
          <p className="text-stone-300 text-lg mb-8 max-w-2xl mx-auto">
            Join our community of Christian authors. Write, publish, and earn from your inspirational content.
          </p>
          <Link to={createPageUrl('BecomeAuthor')}>
            <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-stone-800">
              Start Writing Today
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}