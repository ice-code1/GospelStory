import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createPageUrl } from '../utils';
import ChapterContent from '../components/reader/ChapterContent';
import ReaderSettings from '../components/reader/ReaderSettings';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  ChevronLeft, 
  ChevronRight, 
  List, 
  X,
  BookOpen,
  Bookmark,
  Home
} from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

export default function ChapterReader() {
  const urlParams = new URLSearchParams(window.location.search);
  const bookId = urlParams.get('bookId');
  const chapterId = urlParams.get('chapterId');
  
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [showHeader, setShowHeader] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [showChapterList, setShowChapterList] = useState(false);
  const [preferences, setPreferences] = useState({
    fontSize: 'medium',
    theme: 'light',
    lineHeight: 'normal'
  });
  const [lastScrollY, setLastScrollY] = useState(0);

  useEffect(() => {
    const loadUser = async () => {
      const { data: authData } = await supabase.auth.getUser();

      if (!authData?.user) {
        setUser(null);
        return;
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('reading_preferences')
        .eq('id', authData.user.id)
        .single();

      setUser(authData.user);

      if (profile?.reading_preferences) {
        setPreferences(profile.reading_preferences);
      }
    };

    loadUser();
  }, []);

  // Handle scroll to show/hide header
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY > lastScrollY && currentScrollY > 100) {
        setShowHeader(false);
      } else {
        setShowHeader(true);
      }
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  const { data: book } = useQuery({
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


  const { data: chapter, isLoading: loadingChapter } = useQuery({
    queryKey: ['chapter', chapterId],
    enabled: !!chapterId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('chapters')
        .select('*')
        .eq('id', chapterId)
        .eq('status', 'published')
        .single();

      if (error) throw error;
      return data;
    },
  });


 const { data: chapters = [] } = useQuery({
    queryKey: ['chapters', bookId],
    enabled: !!bookId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('chapters')
        .select('*')
        .eq('book_id', bookId)
        .eq('status', 'published')
        .order('chapter_number');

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


  // Update reading progress
  const updateProgressMutation = useMutation({
    mutationFn: async () => {
      if (!user || !chapter) return;

      const { error } = await supabase
        .from('reading_progress')
        .upsert({
          user_id: user.id,
          book_id: bookId,
          current_chapter_id: chapterId,
          current_chapter_number: chapter.chapter_number,
          last_read_date: new Date().toISOString(),
        }, {
          onConflict: 'user_id,book_id'
        });

      if (error) throw error;
    }
  });


  // Track chapter read
  useEffect(() => {
    if (chapter && user) {
      updateProgressMutation.mutate();
    }
  }, [chapterId, user]);

  // Increment reads
  useEffect(() => {
    if (!chapterId) return;

    supabase.rpc('increment_chapter_reads', {
      chapter_id: chapterId
    });
  }, [chapterId]);


  const currentIndex = chapters.findIndex(c => c.id === chapterId);
  const prevChapter = currentIndex > 0 ? chapters[currentIndex - 1] : null;
  const nextChapter = currentIndex < chapters.length - 1 ? chapters[currentIndex + 1] : null;

  const purchasedChapterIds = new Set(purchases.map(p => p.chapter_id));

  const isChapterAccessible = (ch, index) => {
    if (book?.book_type === 'fully_free') return true;
    if (book?.book_type === 'partially_paid' && index < (book?.free_chapters || 0)) return true;
    return purchasedChapterIds.has(ch.id);
  };

  const handlePreferencesChange = async (newPrefs) => {
    setPreferences(newPrefs);

    if (!user) return;

    await supabase
      .from('profiles')
      .update({ reading_preferences: newPrefs })
      .eq('id', user.id);
  };


  const themeColors = {
    light: { bg: 'bg-white', text: 'text-stone-800', border: 'border-stone-200' },
    sepia: { bg: 'bg-amber-50', text: 'text-amber-900', border: 'border-amber-200' },
    dark: { bg: 'bg-stone-900', text: 'text-stone-100', border: 'border-stone-700' }
  }[preferences.theme];

  if (loadingChapter) {
    return (
      <div className={`min-h-screen ${themeColors.bg} p-8`}>
        <div className="max-w-3xl mx-auto space-y-4">
          <Skeleton className="h-8 w-1/2" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      </div>
    );
  }

  if (!chapter) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <div className="text-center">
          <BookOpen className="w-12 h-12 text-stone-400 mx-auto mb-4" />
          <h2 className="text-xl font-medium text-stone-800 mb-2">Chapter not found</h2>
          <Link to={createPageUrl('BookDetail') + `?id=${bookId}`}>
            <Button variant="outline">Back to Book</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${themeColors.bg}`}>
      {/* Header */}
      <header 
        className={`fixed top-0 left-0 right-0 z-50 ${themeColors.bg} ${themeColors.border} border-b transition-transform duration-300 ${
          showHeader ? 'translate-y-0' : '-translate-y-full'
        }`}
      >
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Link to={createPageUrl('BookDetail') + `?id=${bookId}`}>
              <Button variant="ghost" size="icon" className="rounded-full">
                <ChevronLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div className="hidden sm:block">
              <p className={`text-sm font-medium ${themeColors.text} line-clamp-1`}>{book?.title}</p>
              <p className="text-xs text-stone-500">Chapter {chapter.chapter_number}</p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {/* Chapter List */}
            <Sheet open={showChapterList} onOpenChange={setShowChapterList}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full">
                  <List className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className={themeColors.bg}>
                <SheetHeader className="mb-6">
                  <SheetTitle className={`font-serif ${themeColors.text}`}>Chapters</SheetTitle>
                </SheetHeader>
                <div className="space-y-1">
                  {chapters.map((ch, idx) => {
                    const accessible = isChapterAccessible(ch, idx);
                    return (
                      <Link
                        key={ch.id}
                        to={accessible 
                          ? createPageUrl('ChapterReader') + `?bookId=${bookId}&chapterId=${ch.id}`
                          : '#'
                        }
                        onClick={() => accessible && setShowChapterList(false)}
                        className={`block p-3 rounded-lg transition-colors ${
                          ch.id === chapterId 
                            ? 'bg-stone-200 dark:bg-stone-700' 
                            : accessible 
                              ? 'hover:bg-stone-100 dark:hover:bg-stone-800' 
                              : 'opacity-50 cursor-not-allowed'
                        }`}
                      >
                        <p className={`text-sm font-medium ${themeColors.text}`}>
                          {ch.chapter_number}. {ch.title}
                        </p>
                      </Link>
                    );
                  })}
                </div>
              </SheetContent>
            </Sheet>

            {/* Settings */}
            <ReaderSettings
              preferences={preferences}
              onPreferencesChange={handlePreferencesChange}
              open={showSettings}
              onOpenChange={setShowSettings}
            />

            <Link to={createPageUrl('Home')}>
              <Button variant="ghost" size="icon" className="rounded-full">
                <Home className="w-5 h-5" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Chapter Title */}
      <div className={`pt-24 pb-8 px-6 text-center ${themeColors.bg}`}>
        <p className="text-sm text-stone-500 mb-2">Chapter {chapter.chapter_number}</p>
        <h1 className={`font-serif text-2xl md:text-3xl font-medium ${themeColors.text}`}>
          {chapter.title}
        </h1>
      </div>

      {/* Content */}
      <ChapterContent content={chapter.content} preferences={preferences} />

      {/* Navigation */}
      <div className={`${themeColors.bg} ${themeColors.border} border-t py-8`}>
        <div className="max-w-3xl mx-auto px-6">
          <div className="flex items-center justify-between gap-4">
            {prevChapter ? (
              <Link 
                to={createPageUrl('ChapterReader') + `?bookId=${bookId}&chapterId=${prevChapter.id}`}
                className="flex-1"
              >
                <Button variant="outline" className="w-full justify-start gap-2">
                  <ChevronLeft className="w-4 h-4" />
                  <span className="truncate">Previous</span>
                </Button>
              </Link>
            ) : (
              <div className="flex-1" />
            )}

            {nextChapter ? (
              isChapterAccessible(nextChapter, currentIndex + 1) ? (
                <Link 
                  to={createPageUrl('ChapterReader') + `?bookId=${bookId}&chapterId=${nextChapter.id}`}
                  className="flex-1"
                >
                  <Button className="w-full justify-end gap-2 bg-stone-800 hover:bg-stone-900">
                    <span className="truncate">Next Chapter</span>
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </Link>
              ) : (
                <Link 
                  to={createPageUrl('UnlockChapter') + `?bookId=${bookId}&chapterId=${nextChapter.id}`}
                  className="flex-1"
                >
                  <Button className="w-full justify-end gap-2 bg-amber-600 hover:bg-amber-700">
                    <span className="truncate">Unlock Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </Link>
              )
            ) : (
              <div className="flex-1 text-center">
                <p className={`text-sm ${themeColors.text}`}>End of book</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}