import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase} from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { createPageUrl } from '../utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BookOpen, Clock, ChevronRight, Search, BookMarked, History } from 'lucide-react';

export default function Library() {
  const [user, setUser] = useState(null);
  const [isLoadingUser, setIsLoadingUser] = useState(true);

 
    /* ---------------- AUTH ---------------- */
  useEffect(() => {
    const loadUser = async () => {
      const { data, error } = await supabase.auth.getUser();
      if (error || !data?.user) {
        window.location.href = createPageUrl('SignIn');
        return;
      }
      setUser(data.user);
      setIsLoadingUser(false);
    };
    loadUser();
  }, []);


  /* ---------------- READING PROGRESS ---------------- */
  const { data: readingProgress = [], isLoading: loadingProgress } = useQuery({
    queryKey: ['myReadingProgress', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('reading_progress')
        .select('*')
        .eq('user_id', user.id)
        .order('last_read_date', { ascending: false });

      if (error) throw error;
      return data ?? [];
    },
  });

  /* ---------------- BOOKMARKS ---------------- */
  const { data: bookmarks = [], isLoading: loadingBookmarks } = useQuery({
    queryKey: ['myBookmarks', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('bookmarks')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data ?? [];
    },
  });

  /* ---------------- BOOK IDS ---------------- */
  const bookIds = [...new Set(readingProgress.map(p => p.book_id))];

  const { data: purchases = [], isLoading: loadingPurchases } = useQuery({
    queryKey: ['myPurchases', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('chapter_purchases')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data ?? [];
    },
  });



  
   /* ---------------- BOOKS ---------------- */
  const { data: books = [], isLoading: loadingBooks } = useQuery({
    queryKey: ['libraryBooks', bookIds],
    enabled: bookIds.length > 0,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('books')
        .select('*')
        .in('id', bookIds);

      if (error) throw error;
      return data ?? [];
    },
  });

  const getBook = (bookId) => books.find(b => b.id === bookId);



  if (isLoadingUser) {
    return (
      <div className="min-h-screen bg-stone-50 py-8">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <Skeleton className="h-10 w-48 mb-8" />
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-32 w-full rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-stone-50 py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <h1 className="font-serif text-3xl font-medium text-stone-800 mb-2">My Library</h1>
        <p className="text-stone-600 mb-8">Your reading history and bookmarks</p>

        <Tabs defaultValue="reading" className="space-y-6">
          <TabsList className="bg-white border border-stone-200">
            <TabsTrigger value="reading" className="gap-2">
              <History className="w-4 h-4" />
              Continue Reading
            </TabsTrigger>
            <TabsTrigger value="bookmarks" className="gap-2">
              <BookMarked className="w-4 h-4" />
              Bookmarks
            </TabsTrigger>
          </TabsList>

          {/* Continue Reading */}
          <TabsContent value="reading">
            {loadingProgress || loadingBooks ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-32 w-full rounded-xl" />
                ))}
              </div>
            ) : readingProgress.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-stone-100">
                <BookOpen className="w-12 h-12 text-stone-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-stone-800 mb-2">No reading history yet</h3>
                <p className="text-stone-500 mb-6">Start exploring our collection of books</p>
                <Link to={createPageUrl('Browse')}>
                  <Button className="bg-stone-800 hover:bg-stone-900">
                    <Search className="w-4 h-4 mr-2" />
                    Browse Books
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {readingProgress.map((progress) => {
                  const book = getBook(progress.book_id);
                  if (!book) return null;
                  
                  return (
                    <Link
                      key={progress.id}
                      to={createPageUrl('ChapterReader') + `?bookId=${progress.book_id}&chapterId=${progress.current_chapter_id}`}
                      className="block bg-white rounded-xl border border-stone-100 p-4 hover:shadow-md transition-shadow"
                    >
                      <div className="flex gap-4">
                        <div className="w-20 h-28 rounded-lg overflow-hidden bg-stone-200 shrink-0">
                          {book.cover_image ? (
                            <img 
                              src={book.cover_image} 
                              alt={book.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <BookOpen className="w-8 h-8 text-stone-400" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium text-stone-800 mb-1 line-clamp-1">{book.title}</h3>
                          <p className="text-sm text-stone-500 mb-2">{book.author_name}</p>
                          <div className="flex items-center gap-2 text-xs text-stone-400">
                            <Clock className="w-3 h-3" />
                            <span>Chapter {progress.current_chapter_number} of {book.published_chapters}</span>
                          </div>
                          <div className="mt-3">
                            <div className="h-1.5 bg-stone-100 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-stone-600 rounded-full"
                                style={{ 
                                  width: `${Math.min(100, (progress.current_chapter_number / (book.published_chapters || 1)) * 100)}%` 
                                }}
                              />
                            </div>
                          </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-stone-400 shrink-0 self-center" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* Bookmarks */}
          <TabsContent value="bookmarks">
            {loadingBookmarks ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-24 w-full rounded-xl" />
                ))}
              </div>
            ) : bookmarks.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-stone-100">
                <BookMarked className="w-12 h-12 text-stone-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-stone-800 mb-2">No bookmarks yet</h3>
                <p className="text-stone-500">Bookmark chapters while reading to find them here</p>
              </div>
            ) : (
              <div className="space-y-3">
                {bookmarks.map((bookmark) => (
                  <Link
                    key={bookmark.id}
                    to={createPageUrl('ChapterReader') + `?bookId=${bookmark.book_id}&chapterId=${bookmark.chapter_id}`}
                    className="block bg-white rounded-xl border border-stone-100 p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-stone-500 mb-1">Book ID: {bookmark.book_id}</p>
                        {bookmark.note && (
                          <p className="text-stone-600 text-sm">{bookmark.note}</p>
                        )}
                      </div>
                      <ChevronRight className="w-5 h-5 text-stone-400" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}