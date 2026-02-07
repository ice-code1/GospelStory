import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createPageUrl } from '../utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  BookOpen, 
  Plus, 
  ChevronRight,
  ArrowLeft,
  Settings,
  FileText,
  Pencil,
  Trash2,
  Eye,
  Send,
  MoreVertical,
  GripVertical,
  Loader2,
  Save
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { toast } from 'sonner';

const statusConfig = {
  draft: { label: 'Draft', color: 'bg-stone-100 text-stone-700' },
  submitted: { label: 'Pending', color: 'bg-amber-100 text-amber-700' },
  approved: { label: 'Approved', color: 'bg-blue-100 text-blue-700' },
  published: { label: 'Published', color: 'bg-emerald-100 text-emerald-700' },
  rejected: { label: 'Rejected', color: 'bg-red-100 text-red-700' },
};

export default function AuthorBookEdit() {
  const urlParams = new URLSearchParams(window.location.search);
  const bookId = urlParams.get('id');
  
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      try {
        // Get the currently logged-in user
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        if (userError || !user) {
          // Redirect to login if no user
          window.location.href = createPageUrl('Login');
          return;
        }

        // Fetch the author's profile
        const { data: authorProfile, error: profileError } = await supabase
          .from('author_profiles')
          .select('*')
          .eq('user_id', user.id)
          .single();

        if (profileError || !authorProfile) {
          // Redirect to BecomeAuthor if the user is not an author
          window.location.href = createPageUrl('BecomeAuthor');
          return;
        }

        // Set user with author info
        setUser({ ...user, is_author: true, authorProfile });
      } catch (e) {
        console.error('Error loading user:', e);
        window.location.href = createPageUrl('Login');
      } finally {
        setIsLoading(false);
      }
    };

    loadUser();
  }, []);


    const { data: book, isLoading: loadingBook } = useQuery({
    queryKey: ['book', bookId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('books')
        .select('*')
        .eq('id', bookId)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!bookId,
  });


  const { data: chapters = [], isLoading: loadingChapters } = useQuery({
    queryKey: ['bookChapters', bookId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('chapters')
        .select('*')
        .eq('book_id', bookId)
        .order('chapter_number', { ascending: true });

      if (error) throw error;
      return data;
    },
    enabled: !!bookId,
  });


  // Submit book for review
  const submitMutation = useMutation({
    mutationFn: async () => {
      const { error } = await supabase
        .from('books')
        .update({ status: 'submitted' })
        .eq('id', bookId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['book', bookId]);
      toast.success('Book submitted for review!');
    },
    onError: () => toast.error('Failed to submit book'),
  });

  // Delete chapter
 const deleteChapterMutation = useMutation({
    mutationFn: async (chapterId) => {
      const { error: deleteError } = await supabase
        .from('chapters')
        .delete()
        .eq('id', chapterId);

      if (deleteError) throw deleteError;

      // update total_chapters in books
      const { error: updateError } = await supabase
        .from('books')
        .update({
          total_chapters: Math.max(0, (book?.total_chapters || 0) - 1),
        })
        .eq('id', bookId);

      if (updateError) throw updateError;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['bookChapters', bookId]);
      queryClient.invalidateQueries(['book', bookId]);
      toast.success('Chapter deleted');
    },
    onError: () => toast.error('Failed to delete chapter'),
  });


  const canSubmit = book?.status === 'draft' && chapters.length > 0;
  const canEdit = book?.status === 'draft' || book?.status === 'rejected';

  if (isLoading || loadingBook) {
    return (
      <div className="min-h-screen bg-stone-50 py-8">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <Skeleton className="h-10 w-64 mb-8" />
          <Skeleton className="h-64 w-full rounded-xl" />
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
          <Link to={createPageUrl('AuthorBooks')}>
            <Button variant="outline">Back to Books</Button>
          </Link>
        </div>
      </div>
    );
  }

  const status = statusConfig[book.status] || statusConfig.draft;

  return (
    <div className="min-h-screen bg-stone-50 py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="mb-8">
          <Link to={createPageUrl('AuthorBooks')} className="inline-flex items-center text-sm text-stone-600 hover:text-stone-900 mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to My Books
          </Link>
          
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3">
              <h1 className="font-serif text-2xl md:text-3xl font-medium text-stone-800">{book.title}</h1>
              <Badge className={status.color}>{status.label}</Badge>
            </div>
            
            <div className="flex items-center gap-2">
              {canSubmit && (
                <Button
                  onClick={() => submitMutation.mutate()}
                  disabled={submitMutation.isPending}
                  className="bg-stone-800 hover:bg-stone-900"
                >
                  {submitMutation.isPending ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4 mr-2" />
                  )}
                  Submit for Review
                </Button>
              )}
              {book.status === 'published' && (
                <Link to={createPageUrl('BookDetail') + `?id=${bookId}`}>
                  <Button variant="outline">
                    <Eye className="w-4 h-4 mr-2" />
                    View Public Page
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Rejection Notice */}
        {book.status === 'rejected' && book.rejection_reason && (
          <Card className="mb-6 border-red-200 bg-red-50">
            <CardContent className="p-4">
              <h3 className="font-medium text-red-800 mb-1">Rejection Reason</h3>
              <p className="text-sm text-red-700">{book.rejection_reason}</p>
            </CardContent>
          </Card>
        )}

        <Tabs defaultValue="chapters" className="space-y-6">
          <TabsList className="bg-white border border-stone-200">
            <TabsTrigger value="chapters" className="gap-2">
              <FileText className="w-4 h-4" />
              Chapters
            </TabsTrigger>
            <TabsTrigger value="settings" className="gap-2">
              <Settings className="w-4 h-4" />
              Settings
            </TabsTrigger>
          </TabsList>

          {/* Chapters Tab */}
          <TabsContent value="chapters">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="font-serif">Chapters ({chapters.length})</CardTitle>
                {canEdit && (
                  <Link to={createPageUrl('AuthorChapterEdit') + `?bookId=${bookId}`}>
                    <Button className="bg-stone-800 hover:bg-stone-900">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Chapter
                    </Button>
                  </Link>
                )}
              </CardHeader>
              <CardContent>
                {loadingChapters ? (
                  <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-16 w-full" />
                    ))}
                  </div>
                ) : chapters.length === 0 ? (
                  <div className="text-center py-12">
                    <FileText className="w-12 h-12 text-stone-400 mx-auto mb-4" />
                    <h3 className="font-medium text-stone-800 mb-2">No chapters yet</h3>
                    <p className="text-stone-500 mb-6">Start writing your first chapter</p>
                    {canEdit && (
                      <Link to={createPageUrl('AuthorChapterEdit') + `?bookId=${bookId}`}>
                        <Button className="bg-stone-800 hover:bg-stone-900">
                          <Plus className="w-4 h-4 mr-2" />
                          Write First Chapter
                        </Button>
                      </Link>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {chapters.map((chapter, index) => {
                      const chapterStatus = statusConfig[chapter.status] || statusConfig.draft;
                      const isFree = book.book_type === 'fully_free' || 
                        (book.book_type === 'partially_paid' && index < (book.free_chapters || 0));
                      
                      return (
                        <div
                          key={chapter.id}
                          className="flex items-center gap-3 p-4 rounded-xl bg-stone-50 hover:bg-stone-100 transition-colors"
                        >
                          <span className="text-sm font-medium text-stone-400 w-8">
                            {chapter.chapter_number}
                          </span>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-medium text-stone-800 line-clamp-1">
                              {chapter.title}
                            </h3>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge className={chapterStatus.color} variant="outline">
                                {chapterStatus.label}
                              </Badge>
                              {isFree && (
                                <Badge variant="outline" className="text-emerald-600 border-emerald-200">
                                  Free
                                </Badge>
                              )}
                              {chapter.word_count > 0 && (
                                <span className="text-xs text-stone-500">
                                  {chapter.word_count.toLocaleString()} words
                                </span>
                              )}
                            </div>
                          </div>

                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreVertical className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem asChild>
                                <Link 
                                  to={createPageUrl('AuthorChapterEdit') + `?bookId=${bookId}&chapterId=${chapter.id}`}
                                  className="flex items-center"
                                >
                                  <Pencil className="w-4 h-4 mr-2" />
                                  Edit
                                </Link>
                              </DropdownMenuItem>
                              {canEdit && (
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <DropdownMenuItem 
                                      onSelect={(e) => e.preventDefault()}
                                      className="text-red-600"
                                    >
                                      <Trash2 className="w-4 h-4 mr-2" />
                                      Delete
                                    </DropdownMenuItem>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>Delete Chapter</AlertDialogTitle>
                                      <AlertDialogDescription>
                                        Are you sure you want to delete "{chapter.title}"? This action cannot be undone.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                                      <AlertDialogAction
                                        onClick={() => deleteChapterMutation.mutate(chapter.id)}
                                        className="bg-red-600 hover:bg-red-700"
                                      >
                                        Delete
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings">
            <Card>
              <CardHeader>
                <CardTitle className="font-serif">Book Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <p className="text-sm text-stone-500">Category</p>
                    <p className="font-medium text-stone-800 mt-1">{book.category?.replace('_', ' ')}</p>
                  </div>
                  <div>
                    <p className="text-sm text-stone-500">Book Type</p>
                    <p className="font-medium text-stone-800 mt-1">{book.book_type?.replace('_', ' ')}</p>
                  </div>
                  {book.book_type === 'partially_paid' && (
                    <div>
                      <p className="text-sm text-stone-500">Free Chapters</p>
                      <p className="font-medium text-stone-800 mt-1">{book.free_chapters}</p>
                    </div>
                  )}
                  {book.book_type !== 'fully_free' && (
                    <div>
                      <p className="text-sm text-stone-500">Price per Chapter</p>
                      <p className="font-medium text-stone-800 mt-1">{book.price_per_chapter} coins</p>
                    </div>
                  )}
                </div>

                {canEdit && (
                  <div className="pt-4 border-t">
                    <Link to={createPageUrl('AuthorBookNew') + `?edit=${bookId}`}>
                      <Button variant="outline">
                        <Settings className="w-4 h-4 mr-2" />
                        Edit Book Details
                      </Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}