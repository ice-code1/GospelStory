import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
//import { base44 } from '@/api/base44Client';
import { supabase } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { createPageUrl } from '../utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  BookOpen, 
  Plus, 
  Eye,
  Coins,
  ChevronRight,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  MoreVertical,
  Pencil,
  Trash2
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const statusConfig = {
  draft: { label: 'Draft', icon: FileText, color: 'bg-stone-100 text-stone-700' },
  submitted: { label: 'Pending', icon: Clock, color: 'bg-amber-100 text-amber-700' },
  approved: { label: 'Approved', icon: CheckCircle, color: 'bg-blue-100 text-blue-700' },
  published: { label: 'Published', icon: CheckCircle, color: 'bg-emerald-100 text-emerald-700' },
  rejected: { label: 'Rejected', icon: XCircle, color: 'bg-red-100 text-red-700' },
};

export default function AuthorBooks() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    const loadUser = async () => {
      try {
        // Get the currently logged-in user from Supabase
        const { data: { user: currentUser }, error: userError } = await supabase.auth.getUser();
        if (userError || !currentUser) {
          // If no user, redirect to login
          window.location.href = createPageUrl('Login');
          return;
        }

        setUser(currentUser);

        // Check if the user has an author profile
        const { data: profiles, error: profileError } = await supabase
          .from('author_profiles')
          .select('*')
          .eq('user_id', currentUser.id);

        if (profileError) throw profileError;

        if (!profiles || profiles.length === 0) {
          // No profile yet, redirect to become author page
          window.location.href = createPageUrl('BecomeAuthor');
          return;
        }

        setAuthorProfile(profiles[0]);
      } catch (err) {
        console.error(err);
        toast.error('Failed to load user');
      } finally {
        setIsLoading(false);
      }
    };

    loadUser();
  }, []);


  const { data: books, isLoading: loadingBooks } = useQuery({
    queryKey: ['authorBooks', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('books')
        .select('*')
        .eq('author_id', user.id)
        .order('created_at', { ascending: false }); // make sure you have a created_at column

      if (error) {
        console.error('Error fetching books:', error);
        return [];
      }
      return data || [];
    },
    enabled: !!user?.is_author,
    initialData: [],
  });

  const filteredBooks = activeTab === 'all' 
    ? books 
    : books.filter(b => b.status === activeTab);

  const getStatusCounts = () => {
    return {
      all: books.length,
      draft: books.filter(b => b.status === 'draft').length,
      submitted: books.filter(b => b.status === 'submitted').length,
      published: books.filter(b => b.status === 'published').length,
      rejected: books.filter(b => b.status === 'rejected').length,
    };
  };

  const counts = getStatusCounts();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-stone-50 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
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

  if (!user?.is_author) return null;

  return (
    <div className="min-h-screen bg-stone-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
          <div>
            <h1 className="font-serif text-3xl font-medium text-stone-800 mb-2">My Books</h1>
            <p className="text-stone-600">Manage all your books and chapters</p>
          </div>
          <Link to={createPageUrl('AuthorBookNew')}>
            <Button className="bg-stone-800 hover:bg-stone-900 mt-4 sm:mt-0">
              <Plus className="w-4 h-4 mr-2" />
              New Book
            </Button>
          </Link>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-white border border-stone-200 p-1">
            <TabsTrigger value="all" className="gap-2">
              All <span className="text-stone-400">({counts.all})</span>
            </TabsTrigger>
            <TabsTrigger value="draft" className="gap-2">
              Drafts <span className="text-stone-400">({counts.draft})</span>
            </TabsTrigger>
            <TabsTrigger value="submitted" className="gap-2">
              Pending <span className="text-stone-400">({counts.submitted})</span>
            </TabsTrigger>
            <TabsTrigger value="published" className="gap-2">
              Published <span className="text-stone-400">({counts.published})</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab}>
            {loadingBooks ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-32 w-full rounded-xl" />
                ))}
              </div>
            ) : filteredBooks.length === 0 ? (
              <Card>
                <CardContent className="py-16 text-center">
                  <BookOpen className="w-12 h-12 text-stone-400 mx-auto mb-4" />
                  <h3 className="font-medium text-stone-800 mb-2">
                    {activeTab === 'all' ? 'No books yet' : `No ${activeTab} books`}
                  </h3>
                  <p className="text-stone-500 mb-6">
                    {activeTab === 'all' 
                      ? 'Start by creating your first book'
                      : `You don't have any ${activeTab} books`
                    }
                  </p>
                  {activeTab === 'all' && (
                    <Link to={createPageUrl('AuthorBookNew')}>
                      <Button className="bg-stone-800 hover:bg-stone-900">
                        <Plus className="w-4 h-4 mr-2" />
                        Create Book
                      </Button>
                    </Link>
                  )}
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {filteredBooks.map((book) => {
                  const status = statusConfig[book.status] || statusConfig.draft;
                  return (
                    <Card key={book.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-0">
                        <div className="flex items-stretch">
                          {/* Cover */}
                          <div className="w-24 md:w-32 shrink-0">
                            <div className="h-full bg-stone-200">
                              {book.cover_image ? (
                                <img 
                                  src={book.cover_image} 
                                  alt={book.title}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center min-h-[120px]">
                                  <BookOpen className="w-8 h-8 text-stone-400" />
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Info */}
                          <div className="flex-1 p-4 md:p-6">
                            <div className="flex items-start justify-between">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-2">
                                  <Badge className={status.color}>
                                    <status.icon className="w-3 h-3 mr-1" />
                                    {status.label}
                                  </Badge>
                                  <Badge variant="outline" className="text-xs">
                                    {book.book_type?.replace('_', ' ')}
                                  </Badge>
                                </div>
                                <h3 className="font-medium text-stone-800 text-lg mb-1 line-clamp-1">
                                  {book.title}
                                </h3>
                                <p className="text-sm text-stone-500 line-clamp-2 mb-3">
                                  {book.description || 'No description'}
                                </p>
                              </div>

                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon" className="shrink-0">
                                    <MoreVertical className="w-4 h-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem asChild>
                                    <Link to={createPageUrl('AuthorBookEdit') + `?id=${book.id}`} className="flex items-center">
                                      <Pencil className="w-4 h-4 mr-2" />
                                      Edit Book
                                    </Link>
                                  </DropdownMenuItem>
                                  {book.status === 'published' && (
                                    <DropdownMenuItem asChild>
                                      <Link to={createPageUrl('BookDetail') + `?id=${book.id}`} className="flex items-center">
                                        <Eye className="w-4 h-4 mr-2" />
                                        View Public Page
                                      </Link>
                                    </DropdownMenuItem>
                                  )}
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>

                            {/* Stats */}
                            <div className="flex items-center gap-6 text-sm text-stone-500">
                              <span className="flex items-center gap-1">
                                <FileText className="w-4 h-4" />
                                {book.total_chapters || 0} chapters
                              </span>
                              <span className="flex items-center gap-1">
                                <Eye className="w-4 h-4" />
                                {(book.total_reads || 0).toLocaleString()} reads
                              </span>
                              {book.book_type !== 'fully_free' && (
                                <span className="flex items-center gap-1">
                                  <Coins className="w-4 h-4" />
                                  {(book.total_earnings || 0).toLocaleString()} earned
                                </span>
                              )}
                            </div>

                            {/* Rejection reason */}
                            {book.status === 'rejected' && book.rejection_reason && (
                              <div className="mt-3 p-3 bg-red-50 rounded-lg text-sm text-red-700">
                                <strong>Rejection reason:</strong> {book.rejection_reason}
                              </div>
                            )}
                          </div>

                          {/* Action */}
                          <Link 
                            to={createPageUrl('AuthorBookEdit') + `?id=${book.id}`}
                            className="hidden md:flex items-center px-6 border-l border-stone-100 hover:bg-stone-50 transition-colors"
                          >
                            <ChevronRight className="w-5 h-5 text-stone-400" />
                          </Link>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}