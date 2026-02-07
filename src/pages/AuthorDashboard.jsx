import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/api/base44Client';

import { useQuery } from '@tanstack/react-query';
import { createPageUrl } from '../utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  BookOpen, 
  Coins, 
  Eye, 
  Plus, 
  TrendingUp,
  AlertCircle,
  ChevronRight,
  FileText,
  Clock,
  CheckCircle
} from 'lucide-react';

export default function AuthorDashboard() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      const { data, error } = await supabase.auth.getUser();

      if (error || !data?.user) {
        window.location.href = createPageUrl('Login');
        return;
      }

      // Fetch profile
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single();

      if (profile.role !== 'author') {
        setIsLoading(false);
        window.location.href = createPageUrl('BecomeAuthor');
        return;
      }


      setUser({ ...data.user, role: profile.role });
      setIsLoading(false);
    };

    loadUser();
  }, []);

    const { data: authorProfile, isLoading: loadingProfile } = useQuery({
      queryKey: ['authorProfile', user?.id],
      queryFn: async () => {
        const { data, error } = await supabase
          .from('author_profiles')
          .select('*')
          .eq('user_id', user.id)
          .single();

        if (error) throw error;
        return data;
      },
      enabled: !!user?.id,
    });



    const { data: books = [], isLoading: loadingBooks } = useQuery({
      queryKey: ['authorBooks', authorProfile?.user_id],
      queryFn: async () => {
        const { data, error } = await supabase
          .from('books')
          .select('*')
          .eq('author_id', authorProfile.user_id)
          .order('published_date', { ascending: false }); // <--- fixed
        if (error) throw error;
        return data;
      },
      enabled: !!authorProfile?.user_id,
    });

    console.log('authorProfile:', authorProfile);






  const totalReads = books.reduce((sum, b) => sum + (b.total_reads || 0), 0);
  const totalEarnings = books.reduce((sum, b) => sum + (b.total_earnings || 0), 0);
  const publishedBooks = books.filter(b => b.status === 'published').length;
  const draftBooks = books.filter(b => b.status === 'draft').length;
  const pendingBooks = books.filter(b => b.status === 'submitted').length;

  const needsVerification = authorProfile?.verification_status !== 'approved' && 
    books.some(b => b.book_type !== 'fully_free');

  if (isLoading || loadingProfile) {
    return (
      <div className="min-h-screen bg-stone-50 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <Skeleton className="h-10 w-48 mb-8" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-32 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (user?.role !== 'author') return null;

  return (
    <div className="min-h-screen bg-stone-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
          <div>
            <h1 className="font-serif text-3xl font-medium text-stone-800 mb-2">Author Dashboard</h1>
            <p className="text-stone-600">Welcome back, {authorProfile?.pen_name || user.full_name}</p>
          </div>
          <Link to={createPageUrl('AuthorBookNew')}>
            <Button className="bg-stone-800 hover:bg-stone-900 mt-4 sm:mt-0">
              <Plus className="w-4 h-4 mr-2" />
              New Book
            </Button>
          </Link>
        </div>

        {/* Verification Alert */}
        {needsVerification && (
          <Card className="mb-6 border-amber-200 bg-amber-50">
            <CardContent className="p-4 flex items-start gap-4">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-medium text-amber-800 mb-1">Verification Required</h3>
                <p className="text-sm text-amber-700 mb-3">
                  Complete your author verification to publish paid content and receive payouts.
                </p>
                <Link to={createPageUrl('AuthorVerification')}>
                  <Button size="sm" className="bg-amber-600 hover:bg-amber-700">
                    Complete Verification
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-blue-600" />
                </div>
              </div>
              <p className="text-2xl font-bold text-stone-800">{books.length}</p>
              <p className="text-sm text-stone-500">Total Books</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
                  <Eye className="w-5 h-5 text-emerald-600" />
                </div>
              </div>
              <p className="text-2xl font-bold text-stone-800">{totalReads.toLocaleString()}</p>
              <p className="text-sm text-stone-500">Total Reads</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
                  <Coins className="w-5 h-5 text-amber-600" />
                </div>
              </div>
              <p className="text-2xl font-bold text-stone-800">{totalEarnings.toLocaleString()}</p>
              <p className="text-sm text-stone-500">Coins Earned</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-purple-600" />
                </div>
              </div>
              <p className="text-2xl font-bold text-stone-800">{publishedBooks}</p>
              <p className="text-sm text-stone-500">Published</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Stats */}
        <div className="flex gap-4 mb-8 flex-wrap">
          <Badge variant="outline" className="px-4 py-2 text-sm">
            <FileText className="w-4 h-4 mr-2" />
            {draftBooks} Drafts
          </Badge>
          <Badge variant="outline" className="px-4 py-2 text-sm">
            <Clock className="w-4 h-4 mr-2" />
            {pendingBooks} Pending Review
          </Badge>
          <Badge variant="outline" className="px-4 py-2 text-sm">
            <CheckCircle className="w-4 h-4 mr-2" />
            {publishedBooks} Published
          </Badge>
        </div>

        {/* Recent Books */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="font-serif">Your Books</CardTitle>
            <Link to={createPageUrl('AuthorBooks')} className="text-sm text-stone-600 hover:text-stone-900">
              View All <ChevronRight className="w-4 h-4 inline" />
            </Link>
          </CardHeader>
          <CardContent>
            {loadingBooks ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-20 w-full" />
                ))}
              </div>
            ) : books.length === 0 ? (
              <div className="text-center py-12">
                <BookOpen className="w-12 h-12 text-stone-400 mx-auto mb-4" />
                <h3 className="font-medium text-stone-800 mb-2">No books yet</h3>
                <p className="text-stone-500 mb-6">Start writing your first book</p>
                <Link to={createPageUrl('AuthorBookNew')}>
                  <Button className="bg-stone-800 hover:bg-stone-900">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Your First Book
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {books.slice(0, 5).map((book) => (
                  <Link
                    key={book.id}
                    to={createPageUrl('AuthorBookEdit') + `?id=${book.id}`}
                    className="flex items-center gap-4 p-4 rounded-xl hover:bg-stone-50 transition-colors"
                  >
                    <div className="w-12 h-16 rounded-lg overflow-hidden bg-stone-200 shrink-0">
                      {book.cover_image ? (
                        <img 
                          src={book.cover_image} 
                          alt={book.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <BookOpen className="w-6 h-6 text-stone-400" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-stone-800 line-clamp-1">{book.title}</h3>
                      <div className="flex items-center gap-3 mt-1 text-sm text-stone-500">
                        <span>{book.published_chapters || 0} chapters</span>
                        <span>•</span>
                        <span>{(book.total_reads || 0).toLocaleString()} reads</span>
                      </div>
                    </div>
                    <Badge 
                      className={
                        book.status === 'published' ? 'bg-emerald-100 text-emerald-700' :
                        book.status === 'submitted' ? 'bg-amber-100 text-amber-700' :
                        book.status === 'rejected' ? 'bg-red-100 text-red-700' :
                        'bg-stone-100 text-stone-700'
                      }
                    >
                      {book.status}
                    </Badge>
                    <ChevronRight className="w-5 h-5 text-stone-400" />
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}