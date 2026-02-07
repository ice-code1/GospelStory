import React, { useState, useEffect } from 'react';
import { supabase } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import BookGrid from '../components/books/BookGrid';
import CategoryFilter, { categories } from '../components/common/CategoryFilter';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

export default function Browse() {
  const urlParams = new URLSearchParams(window.location.search);
  const initialCategory = urlParams.get('category') || 'all';
  const initialType = urlParams.get('type') || 'all';
  const initialSort = urlParams.get('sort') || 'popular';

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(initialCategory);
  const [bookType, setBookType] = useState(initialType);
  const [sortBy, setSortBy] = useState(initialSort);
  const [showFilters, setShowFilters] = useState(false);

  const { data: allBooks = [], isLoading } = useQuery({
    queryKey: ['browseBooks'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('books')
        .select('*')
        .eq('status', 'published')
        .order('published_date', { ascending: false })
        .limit(100);

      if (error) throw error;
      return data;
    },
  });


  // Filter and sort books
  const filteredBooks = allBooks
    .filter((book) => {
      if (category !== 'all' && book.category !== category) return false;
      if (bookType !== 'all' && book.book_type !== bookType) return false;
      if (search) {
        const searchLower = search.toLowerCase();
        return (
          book.title.toLowerCase().includes(searchLower) ||
          book.author_name?.toLowerCase().includes(searchLower) ||
          book.description?.toLowerCase().includes(searchLower)
        );
      }
      return true;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'popular':
          return (b.total_reads || 0) - (a.total_reads || 0);
        case 'new':
          return new Date(b.published_date ) - new Date(a.published_date);
        case 'title':
          return a.title.localeCompare(b.title);
        default:
          return 0;
      }
    });

  const clearFilters = () => {
    setSearch('');
    setCategory('all');
    setBookType('all');
    setSortBy('popular');
  };

  const hasActiveFilters = category !== 'all' || bookType !== 'all' || search;

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-serif text-3xl font-medium text-stone-800 mb-2">Browse Books</h1>
          <p className="text-stone-600">Explore our collection of faith-inspired stories</p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-2xl shadow-sm border border-stone-100 p-4 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
              <Input
                placeholder="Search books, authors..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 border-stone-200"
              />
            </div>

            {/* Sort */}
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-full md:w-44">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="popular">Most Popular</SelectItem>
                <SelectItem value="new">Newest First</SelectItem>
                <SelectItem value="title">Title A-Z</SelectItem>
              </SelectContent>
            </Select>

            {/* Mobile Filters */}
            <Sheet open={showFilters} onOpenChange={setShowFilters}>
              <SheetTrigger asChild className="md:hidden">
                <Button variant="outline" className="gap-2">
                  <SlidersHorizontal className="w-4 h-4" />
                  Filters
                  {hasActiveFilters && (
                    <span className="w-2 h-2 bg-stone-800 rounded-full" />
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent side="bottom" className="rounded-t-3xl">
                <SheetHeader className="mb-6">
                  <SheetTitle className="font-serif">Filters</SheetTitle>
                </SheetHeader>
                <div className="space-y-6 pb-6">
                  <div>
                    <Label className="text-sm font-medium text-stone-700 mb-3 block">Book Type</Label>
                    <div className="space-y-3">
                      {[
                        { value: 'all', label: 'All Books' },
                        { value: 'fully_free', label: 'Free Books' },
                        { value: 'partially_paid', label: 'Partially Free' },
                        { value: 'fully_paid', label: 'Premium' },
                      ].map((type) => (
                        <div key={type.value} className="flex items-center gap-3">
                          <Checkbox
                            id={type.value}
                            checked={bookType === type.value}
                            onCheckedChange={() => setBookType(type.value)}
                          />
                          <Label htmlFor={type.value} className="text-sm">{type.label}</Label>
                        </div>
                      ))}
                    </div>
                  </div>
                  <Button onClick={() => setShowFilters(false)} className="w-full bg-stone-800">
                    Apply Filters
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
          </div>

          {/* Desktop Book Type Filter */}
          <div className="hidden md:flex items-center gap-2 mt-4 pt-4 border-t border-stone-100">
            <span className="text-sm text-stone-500 mr-2">Type:</span>
            {[
              { value: 'all', label: 'All' },
              { value: 'fully_free', label: 'Free' },
              { value: 'partially_paid', label: 'Partial Free' },
              { value: 'fully_paid', label: 'Premium' },
            ].map((type) => (
              <Button
                key={type.value}
                variant={bookType === type.value ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setBookType(type.value)}
                className={bookType === type.value ? 'bg-stone-800' : ''}
              >
                {type.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Category Filter */}
        <div className="mb-6">
          <CategoryFilter selected={category} onChange={setCategory} />
        </div>

        {/* Active Filters */}
        {hasActiveFilters && (
          <div className="flex items-center gap-2 mb-6">
            <span className="text-sm text-stone-500">Active filters:</span>
            {category !== 'all' && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCategory('all')}
                className="gap-1 h-7"
              >
                {categories.find(c => c.value === category)?.label}
                <X className="w-3 h-3" />
              </Button>
            )}
            {bookType !== 'all' && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setBookType('all')}
                className="gap-1 h-7"
              >
                {bookType.replace('_', ' ')}
                <X className="w-3 h-3" />
              </Button>
            )}
            {search && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSearch('')}
                className="gap-1 h-7"
              >
                "{search}"
                <X className="w-3 h-3" />
              </Button>
            )}
            <Button variant="ghost" size="sm" onClick={clearFilters} className="text-stone-500">
              Clear all
            </Button>
          </div>
        )}

        {/* Results Count */}
        <p className="text-sm text-stone-500 mb-6">
          {filteredBooks.length} {filteredBooks.length === 1 ? 'book' : 'books'} found
        </p>

        {/* Book Grid */}
        <BookGrid books={filteredBooks} isLoading={isLoading} columns={5} />
      </div>
    </div>
  );
}