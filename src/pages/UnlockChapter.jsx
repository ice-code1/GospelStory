import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createPageUrl } from '../utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Coins, Lock, BookOpen, ChevronLeft, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function UnlockChapter() {
  const urlParams = new URLSearchParams(window.location.search);
  const bookId = urlParams.get('bookId');
  const chapterId = urlParams.get('chapterId');
  
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [isLoadingUser, setIsLoadingUser] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
      } catch (e) {
        setUser(null);
        base44.auth.redirectToLogin();
      } finally {
        setIsLoadingUser(false);
      }
    };
    loadUser();
  }, []);

  const { data: book, isLoading: loadingBook } = useQuery({
    queryKey: ['book', bookId],
    queryFn: () => base44.entities.Book.filter({ id: bookId }),
    enabled: !!bookId,
    select: (data) => data[0],
  });

  const { data: chapter, isLoading: loadingChapter } = useQuery({
    queryKey: ['chapter', chapterId],
    queryFn: () => base44.entities.Chapter.filter({ id: chapterId }),
    enabled: !!chapterId,
    select: (data) => data[0],
  });

  const { data: wallet } = useQuery({
    queryKey: ['wallet', user?.id],
    queryFn: async () => {
      const wallets = await base44.entities.Wallet.filter({ user_id: user.id });
      return wallets[0];
    },
    enabled: !!user,
  });

  const unlockMutation = useMutation({
    mutationFn: async () => {
      if (!wallet || wallet.coin_balance < book.price_per_chapter) {
        throw new Error('Insufficient coins');
      }

      // Calculate revenue split (70% author, 30% platform)
      const authorShare = Math.floor(book.price_per_chapter * 0.7);
      const platformShare = book.price_per_chapter - authorShare;

      // Create purchase record
      await base44.entities.ChapterPurchase.create({
        user_id: user.id,
        chapter_id: chapterId,
        book_id: bookId,
        coins_spent: book.price_per_chapter,
        author_share: authorShare,
        platform_share: platformShare
      });

      // Deduct from wallet
      await base44.entities.Wallet.update(wallet.id, {
        coin_balance: wallet.coin_balance - book.price_per_chapter,
        total_spent: (wallet.total_spent || 0) + book.price_per_chapter
      });

      // Create transaction record
      await base44.entities.WalletTransaction.create({
        user_id: user.id,
        type: 'unlock',
        amount: -book.price_per_chapter,
        description: `Unlocked Chapter ${chapter.chapter_number}: ${chapter.title}`,
        reference_id: chapterId,
        reference_type: 'chapter'
      });

      // Update book earnings
      await base44.entities.Book.update(bookId, {
        total_earnings: (book.total_earnings || 0) + book.price_per_chapter
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['wallet']);
      queryClient.invalidateQueries(['myPurchases']);
      toast.success('Chapter unlocked!');
      window.location.href = createPageUrl('ChapterReader') + `?bookId=${bookId}&chapterId=${chapterId}`;
    },
    onError: (error) => {
      if (error.message === 'Insufficient coins') {
        toast.error('Not enough coins. Please purchase more.');
      } else {
        toast.error('Failed to unlock chapter. Please try again.');
      }
    }
  });

  if (isLoadingUser || loadingBook || loadingChapter) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-8">
            <Skeleton className="h-12 w-12 rounded-full mx-auto mb-4" />
            <Skeleton className="h-6 w-3/4 mx-auto mb-2" />
            <Skeleton className="h-4 w-1/2 mx-auto" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!user) return null;

  const hasEnoughCoins = wallet && wallet.coin_balance >= (book?.price_per_chapter || 0);

  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardContent className="p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-4">
              <Lock className="w-8 h-8 text-amber-600" />
            </div>
            <h1 className="font-serif text-2xl font-medium text-stone-800 mb-2">
              Unlock Chapter
            </h1>
            <p className="text-stone-500">Purchase this chapter to continue reading</p>
          </div>

          {/* Chapter Info */}
          <div className="bg-stone-100 rounded-xl p-4 mb-6">
            <p className="text-sm text-stone-500 mb-1">{book?.title}</p>
            <p className="font-medium text-stone-800">
              Chapter {chapter?.chapter_number}: {chapter?.title}
            </p>
          </div>

          {/* Price */}
          <div className="flex items-center justify-between py-4 border-b border-stone-200 mb-6">
            <span className="text-stone-600">Price</span>
            <div className="flex items-center gap-2">
              <Coins className="w-5 h-5 text-amber-500" />
              <span className="text-xl font-bold text-stone-800">{book?.price_per_chapter}</span>
            </div>
          </div>

          {/* Wallet Balance */}
          <div className="flex items-center justify-between mb-6">
            <span className="text-stone-600">Your balance</span>
            <span className={`font-medium ${hasEnoughCoins ? 'text-stone-800' : 'text-red-500'}`}>
              {wallet?.coin_balance || 0} coins
            </span>
          </div>

          {/* Insufficient Coins Warning */}
          {!hasEnoughCoins && (
            <div className="flex items-start gap-3 bg-red-50 border border-red-100 rounded-xl p-4 mb-6">
              <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-red-800">Insufficient coins</p>
                <p className="text-sm text-red-600">
                  You need {(book?.price_per_chapter || 0) - (wallet?.coin_balance || 0)} more coins
                </p>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="space-y-3">
            {hasEnoughCoins ? (
              <Button
                onClick={() => unlockMutation.mutate()}
                disabled={unlockMutation.isPending}
                className="w-full bg-stone-800 hover:bg-stone-900"
                size="lg"
              >
                {unlockMutation.isPending ? 'Unlocking...' : 'Unlock Chapter'}
              </Button>
            ) : (
              <Link to={createPageUrl('Wallet')}>
                <Button className="w-full bg-amber-600 hover:bg-amber-700" size="lg">
                  <Coins className="w-4 h-4 mr-2" />
                  Buy Coins
                </Button>
              </Link>
            )}

            <Link to={createPageUrl('BookDetail') + `?id=${bookId}`}>
              <Button variant="outline" className="w-full" size="lg">
                <ChevronLeft className="w-4 h-4 mr-2" />
                Back to Book
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}