import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { createPageUrl } from '../utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  BookOpen, 
  Coins, 
  Eye, 
  Clock, 
  User, 
  Lock,
  ChevronRight,
  BookMarked,
  Share2,
  Heart
} from 'lucide-react';
import { toast } from 'sonner';

export default function BookDetail() {
  const urlParams = new URLSearchParams(window.location.search);
  const bookId = urlParams.get('id');
  
  const [user, setUser] = useState(null);
  const [isLoadingUser, setIsLoadingUser] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      const { data, error } = await supabase.auth.getUser();
      setUser(data?.user ?? null);
      setIsLoadingUser(false);
    };

    loadUser();
  }, []);


  const { data: book, isLoading: loadingBook } = useQuery({
    queryKey: ['book', bookId],
    enabled: !!bookId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('books')
        .select('*')
        .eq('id', bookId)
        .eq('status', 'published')
        .single();

      if (error) throw error;
      return data;
    },
  });


  const { data: chapters = [], isLoading: loadingChapters } = useQuery({
    queryKey: ['chapters', bookId],
    enabled: !!bookId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('chapters')
        .select('*')
        .eq('book_id', bookId)
        .eq('status', 'published')
        .order('chapter_number', { ascending: true });

      if (error) throw error;
      return data;
    },
  });


  const { data: purchases = [] } = useQuery({
    queryKey: ['myPurchases', bookId, user?.id],
    enabled: !!bookId && !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('chapter_purchases')
        .select('chapter_id')
        .eq('book_id', bookId)
        .eq('user_id', user.id);

      if (error) throw error;
      return data;
    },
  });


  const { data: readingProgress } = useQuery({
    queryKey: ['readingProgress', bookId, user?.id],
    enabled: !!bookId && !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('reading_progress')
        .select('*')
        .eq('book_id', bookId)
        .eq('user_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      return data;
    },
  });


  const purchasedChapterIds = new Set(purchases.map(p => p.chapter_id));

  const isChapterAccessible = (chapter, index) => {
    if (book?.book_type === 'fully_free') return true;
    if (book?.book_type === 'partially_paid' && index < (book?.free_chapters || 0)) return true;
    return purchasedChapterIds.has(chapter.id);
  };

  const calculateTotalCost = () => {
    if (!book || book.book_type === 'fully_free') return 0;
    const paidChapters = chapters.filter((ch, idx) => {
      if (book.book_type === 'partially_paid' && idx < (book.free_chapters || 0)) return false;
      return !purchasedChapterIds.has(ch.id);
    });
    return paidChapters.length * (book.price_per_chapter || 0);
  };

  const getBookTypeInfo = () => {
    if (!book) return null;
    switch (book.book_type) {
      case 'fully_free':
        return { label: 'Free', description: 'All chapters free', className: 'bg-emerald-100 text-emerald-700' };
      case 'partially_paid':
        return { 
          label: `${book.free_chapters} Free Chapters`, 
          description: `First ${book.free_chapters} chapters free, then ${book.price_per_chapter} coins/chapter`,
          className: 'bg-amber-100 text-amber-700' 
        };
      case 'fully_paid':
        return { 
          label: 'Premium', 
          description: `${book.price_per_chapter} coins per chapter`,
          className: 'bg-purple-100 text-purple-700' 
        };
      default:
        return null;
    }
  };

  const bookTypeInfo = getBookTypeInfo();

  const handleStartReading = () => {
    const firstChapter = chapters[0];
    if (firstChapter) {
      window.location.href = createPageUrl('ChapterReader') + `?bookId=${bookId}&chapterId=${firstChapter.id}`;
    }
  };

  const handleContinueReading = () => {
    if (readingProgress?.current_chapter_id) {
      window.location.href = createPageUrl('ChapterReader') + `?bookId=${bookId}&chapterId=${readingProgress.current_chapter_id}`;
    } else {
      handleStartReading();
    }
  };

  if (loadingBook) {
    return (
      <div className="min-h-screen bg-stone-50 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid md:grid-cols-3 gap-8">
            <Skeleton className="aspect-[2/3] rounded-2xl" />
            <div className="md:col-span-2 space-y-4">
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-6 w-1/4" />
              <Skeleton className="h-24 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="text-center">
          <BookOpen className="w-12 h-12 text-stone-400 mx-auto mb-4" />
          <h2 className="text-xl font-medium text-stone-800 mb-2">Book not found</h2>
          <Link to={createPageUrl('Browse')}>
            <Button variant="outline">Browse Books</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-b from-stone-100 to-stone-50 pt-8 pb-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid md:grid-cols-3 gap-8 lg:gap-12">
            {/* Cover */}
            <div className="md:col-span-1">
              <div className="sticky top-24">
                <div className="relative aspect-[2/3] rounded-2xl overflow-hidden shadow-xl bg-stone-200">
                  {book.cover_image ? (
                    <img 
                      src={book.cover_image} 
                      alt={book.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-stone-300 to-stone-400">
                      <BookOpen className="w-16 h-16 text-stone-500" />
                    </div>
                  )}
                </div>
                
                {/* Action Buttons */}
                <div className="mt-6 space-y-3">
                  {chapters.length > 0 && (
                    <>
                      {readingProgress ? (
                        <Button 
                          onClick={handleContinueReading}
                          className="w-full bg-stone-800 hover:bg-stone-900"
                          size="lg"
                        >
                          Continue Reading
                          <ChevronRight className="w-4 h-4 ml-2" />
                        </Button>
                      ) : (
                        <Button 
                          onClick={handleStartReading}
                          className="w-full bg-stone-800 hover:bg-stone-900"
                          size="lg"
                        >
                          Start Reading
                          <ChevronRight className="w-4 h-4 ml-2" />
                        </Button>
                      )}
                    </>
                  )}
                  <div className="flex gap-2">
                    <Button variant="outline" className="flex-1" size="lg">
                      <BookMarked className="w-4 h-4 mr-2" />
                      Add to Library
                    </Button>
                    <Button variant="outline" size="lg">
                      <Share2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            {/* Details */}
            <div className="md:col-span-2">
              {/* Badges */}
              <div className="flex flex-wrap gap-2 mb-4">
                {bookTypeInfo && (
                  <Badge className={bookTypeInfo.className}>{bookTypeInfo.label}</Badge>
                )}
                <Badge variant="outline" className="border-stone-300">
                  {book.category?.replace('_', ' ')}
                </Badge>
              </div>

              <h1 className="font-serif text-3xl md:text-4xl font-medium text-stone-800 mb-3">
                {book.title}
              </h1>
              
              <p className="text-lg text-stone-600 mb-6">by {book.author_name}</p>

              {/* Stats */}
              <div className="flex flex-wrap items-center gap-6 text-sm text-stone-500 mb-8">
                <span className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4" />
                  {chapters.length} chapters
                </span>
                <span className="flex items-center gap-2">
                  <Eye className="w-4 h-4" />
                  {book.total_reads?.toLocaleString() || 0} reads
                </span>
                {book.book_type !== 'fully_free' && (
                  <span className="flex items-center gap-2">
                    <Coins className="w-4 h-4" />
                    {book.price_per_chapter} coins/chapter
                  </span>
                )}
              </div>

              {/* Pricing Info */}
              {book.book_type !== 'fully_free' && (
                <div className="bg-white rounded-xl p-6 border border-stone-200 mb-8">
                  <h3 className="font-medium text-stone-800 mb-2">Pricing</h3>
                  <p className="text-stone-600 text-sm mb-4">{bookTypeInfo?.description}</p>
                  {calculateTotalCost() > 0 && (
                    <p className="text-sm">
                      <span className="text-stone-500">Remaining cost to unlock all chapters: </span>
                      <span className="font-semibold text-stone-800">{calculateTotalCost()} coins</span>
                    </p>
                  )}
                </div>
              )}

              {/* Description */}
              <div className="mb-8">
                <h3 className="font-medium text-stone-800 mb-3">About this book</h3>
                <p className="text-stone-600 leading-relaxed whitespace-pre-wrap">
                  {book.description || 'No description available.'}
                </p>
              </div>

              {/* Tags */}
              {book.tags?.length > 0 && (
                <div className="mb-8">
                  <h3 className="font-medium text-stone-800 mb-3">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {book.tags.map((tag) => (
                      <Badge key={tag} variant="outline" className="border-stone-200">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Chapters List */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <h2 className="font-serif text-2xl font-medium text-stone-800 mb-6">
          Chapters ({chapters.length})
        </h2>
        
        <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
          {loadingChapters ? (
            <div className="p-6 space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : chapters.length === 0 ? (
            <div className="p-12 text-center text-stone-500">
              <BookOpen className="w-10 h-10 mx-auto mb-3 text-stone-400" />
              <p>No chapters published yet</p>
            </div>
          ) : (
            <div className="divide-y divide-stone-100">
              {chapters.map((chapter, index) => {
                const accessible = isChapterAccessible(chapter, index);
                const isFree = book.book_type === 'fully_free' || 
                  (book.book_type === 'partially_paid' && index < (book.free_chapters || 0));
                
                return (
                  <Link
                    key={chapter.id}
                    to={accessible 
                      ? createPageUrl('ChapterReader') + `?bookId=${bookId}&chapterId=${chapter.id}`
                      : createPageUrl('UnlockChapter') + `?bookId=${bookId}&chapterId=${chapter.id}`
                    }
                    className={`flex items-center justify-between p-4 md:p-5 hover:bg-stone-50 transition-colors ${
                      !accessible ? 'opacity-75' : ''
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <span className="text-sm font-medium text-stone-400 w-8">
                        {chapter.chapter_number}
                      </span>
                      <div>
                        <h3 className="font-medium text-stone-800">{chapter.title}</h3>
                        {chapter.word_count > 0 && (
                          <p className="text-sm text-stone-500">
                            {Math.ceil(chapter.word_count / 200)} min read
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {isFree && (
                        <Badge variant="outline" className="text-xs border-emerald-200 text-emerald-600">
                          Free
                        </Badge>
                      )}
                      {!accessible ? (
                        <div className="flex items-center gap-2 text-stone-400">
                          <Lock className="w-4 h-4" />
                          <span className="text-sm">{book.price_per_chapter}</span>
                          <Coins className="w-4 h-4" />
                        </div>
                      ) : (
                        <ChevronRight className="w-5 h-5 text-stone-400" />
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}