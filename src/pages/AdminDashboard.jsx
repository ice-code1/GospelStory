import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createPageUrl } from '../utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  BookOpen, 
  Users, 
  Shield,
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  ChevronRight,
  Search,
  Loader2
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';

export default function AdminDashboard() {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('books');
  const [selectedItem, setSelectedItem] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectDialog, setShowRejectDialog] = useState(false);

  useEffect(() => {
    const loadUser = async () => {
      try {
        // 1️⃣ Get authenticated user
        const { data: { user: authUser }, error: authError } =
          await supabase.auth.getUser();

        if (authError || !authUser) {
          window.location.href = createPageUrl('Login');
          return;
        }

        // 2️⃣ Get profile (THIS is where role lives)
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', authUser.id)
          .single();

        if (profileError || !profile) {
          window.location.href = createPageUrl('Home');
          return;
        }

        // 3️⃣ Enforce admin access
        if (profile.role !== 'admin') {
          window.location.href = createPageUrl('Home');
          return;
        }

        // 4️⃣ Store merged user
        setUser({
          ...authUser,
          role: profile.role,
        });

      } catch (err) {
        console.error(err);
        toast.error('Failed to load user');
      } finally {
        setIsLoading(false);
      }
    };

    loadUser();
  }, []);



  // Pending books
const { data: pendingBooks = [], isLoading: loadingBooks } = useQuery({
  queryKey: ['pendingBooks'],
  queryFn: async () => {
    const { data, error } = await supabase
      .from('books')
      .select('*')
      .eq('status', 'submitted')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },
  enabled: !!user && user.role === 'admin',
});

// Pending verifications
  const { data: pendingVerifications = [], isLoading: loadingVerifications } = useQuery({
    queryKey: ['pendingVerifications'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('author_profiles')
        .select('*')
        .eq('verification_status', 'pending')
        .order('verification_submitted_date', { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!user && user.role === 'admin',
  });

  // All books
  const { data: allBooks = [] } = useQuery({
    queryKey: ['allBooks'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('books')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);
      if (error) throw error;
      return data;
    },
    enabled: !!user && user.role === 'admin',
  });




 const approveBookMutation = useMutation({
  mutationFn: async (book) => {
    // Update book status
    await supabase
      .from('books')
      .update({ status: 'published', published_date: new Date().toISOString() })
      .eq('id', book.id);

    // Update all draft/submitted chapters
    const { data: chapters } = await supabase
      .from('chapters')
      .select('*')
      .eq('book_id', book.id);

    for (const chapter of chapters) {
      if (chapter.status === 'draft' || chapter.status === 'submitted') {
        await supabase
          .from('chapters')
          .update({ status: 'published', published_date: new Date().toISOString() })
          .eq('id', chapter.id);
      }
    }

    // Update published_chapters count
    await supabase
      .from('books')
      .update({ published_chapters: chapters.length })
      .eq('id', book.id);
  },
  onSuccess: () => {
    queryClient.invalidateQueries(['pendingBooks']);
    queryClient.invalidateQueries(['allBooks']);
    toast.success('Book approved and published!');
  },
});

const rejectBookMutation = useMutation({
  mutationFn: async ({ book, reason }) => {
    await supabase
      .from('books')
      .update({ status: 'rejected', rejection_reason: reason })
      .eq('id', book.id);
  },
  onSuccess: () => {
    queryClient.invalidateQueries(['pendingBooks']);
    queryClient.invalidateQueries(['allBooks']);
    setShowRejectDialog(false);
    setRejectionReason('');
    toast.success('Book rejected');
  },
});

const approveVerificationMutation = useMutation({
  mutationFn: async (profile) => {
    await supabase
      .from('author_profiles')
      .update({ verification_status: 'approved' })
      .eq('id', profile.id);
  },
  onSuccess: () => {
    queryClient.invalidateQueries(['pendingVerifications']);
    toast.success('Verification approved!');
  },
});

const rejectVerificationMutation = useMutation({
  mutationFn: async ({ profile, reason }) => {
    await supabase
      .from('author_profiles')
      .update({ verification_status: 'rejected', verification_rejection_reason: reason })
      .eq('id', profile.id);
  },
  onSuccess: () => {
    queryClient.invalidateQueries(['pendingVerifications']);
    setShowRejectDialog(false);
    setRejectionReason('');
    toast.success('Verification rejected');
  },
});



  if (isLoading) {
    return (
      <div className="min-h-screen bg-stone-50 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <Skeleton className="h-10 w-48 mb-8" />
          <div className="grid grid-cols-3 gap-4 mb-8">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-32 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (user?.role !== 'admin') return null;

  return (
    <div className="min-h-screen bg-stone-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <Shield className="w-8 h-8 text-stone-700" />
          <div>
            <h1 className="font-serif text-3xl font-medium text-stone-800">Admin Dashboard</h1>
            <p className="text-stone-600">Manage content and author verifications</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center">
                  <Clock className="w-6 h-6 text-amber-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-stone-800">{pendingBooks.length}</p>
                  <p className="text-sm text-stone-500">Pending Books</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center">
                  <Users className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-stone-800">{pendingVerifications.length}</p>
                  <p className="text-sm text-stone-500">Pending Verifications</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-emerald-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-stone-800">
                    {allBooks.filter(b => b.status === 'published').length}
                  </p>
                  <p className="text-sm text-stone-500">Published Books</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-white border border-stone-200 mb-6">
            <TabsTrigger value="books" className="gap-2">
              <BookOpen className="w-4 h-4" />
              Book Reviews
              {pendingBooks.length > 0 && (
                <Badge className="bg-amber-500 ml-2">{pendingBooks.length}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="verifications" className="gap-2">
              <Shield className="w-4 h-4" />
              Verifications
              {pendingVerifications.length > 0 && (
                <Badge className="bg-purple-500 ml-2">{pendingVerifications.length}</Badge>
              )}
            </TabsTrigger>
          </TabsList>

          {/* Books Tab */}
          <TabsContent value="books">
            <Card>
              <CardHeader>
                <CardTitle className="font-serif">Pending Book Reviews</CardTitle>
              </CardHeader>
              <CardContent>
                {loadingBooks ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-24 w-full" />
                    ))}
                  </div>
                ) : pendingBooks.length === 0 ? (
                  <div className="text-center py-12 text-stone-500">
                    <CheckCircle className="w-12 h-12 mx-auto mb-4 text-emerald-500" />
                    <p>No pending books to review</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pendingBooks.map((book) => (
                      <div 
                        key={book.id}
                        className="flex items-center gap-4 p-4 rounded-xl bg-stone-50"
                      >
                        <div className="w-16 h-20 rounded-lg overflow-hidden bg-stone-200 shrink-0">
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
                          <h3 className="font-medium text-stone-800">{book.title}</h3>
                          <p className="text-sm text-stone-500">{book.author_name}</p>
                          <div className="flex gap-2 mt-2">
                            <Badge variant="outline">{book.category}</Badge>
                            <Badge variant="outline">{book.book_type?.replace('_', ' ')}</Badge>
                            <Badge variant="outline">{book.total_chapters} chapters</Badge>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Link to={createPageUrl('BookDetail') + `?id=${book.id}`}>
                            <Button variant="outline" size="sm">
                              <Eye className="w-4 h-4 mr-1" />
                              Preview
                            </Button>
                          </Link>
                          <Button
                            size="sm"
                            onClick={() => approveBookMutation.mutate(book)}
                            disabled={approveBookMutation.isPending}
                            className="bg-emerald-600 hover:bg-emerald-700"
                          >
                            {approveBookMutation.isPending ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <CheckCircle className="w-4 h-4 mr-1" />
                            )}
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedItem(book);
                              setShowRejectDialog(true);
                            }}
                            className="text-red-600 border-red-200 hover:bg-red-50"
                          >
                            <XCircle className="w-4 h-4 mr-1" />
                            Reject
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Verifications Tab */}
          <TabsContent value="verifications">
            <Card>
              <CardHeader>
                <CardTitle className="font-serif">Pending Author Verifications</CardTitle>
              </CardHeader>
              <CardContent>
                {loadingVerifications ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-24 w-full" />
                    ))}
                  </div>
                ) : pendingVerifications.length === 0 ? (
                  <div className="text-center py-12 text-stone-500">
                    <CheckCircle className="w-12 h-12 mx-auto mb-4 text-emerald-500" />
                    <p>No pending verifications</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pendingVerifications.map((profile) => (
                      <div 
                        key={profile.id}
                        className="flex items-center gap-4 p-4 rounded-xl bg-stone-50"
                      >
                        <div className="flex-1">
                          <h3 className="font-medium text-stone-800">{profile.legal_name}</h3>
                          <p className="text-sm text-stone-500">Pen name: {profile.pen_name}</p>
                          <div className="flex gap-2 mt-2">
                            <Badge variant="outline">{profile.country}</Badge>
                            <Badge variant="outline">{profile.payout_method}</Badge>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            onClick={() => approveVerificationMutation.mutate(profile)}
                            disabled={approveVerificationMutation.isPending}
                            className="bg-emerald-600 hover:bg-emerald-700"
                          >
                            <CheckCircle className="w-4 h-4 mr-1" />
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedItem(profile);
                              setShowRejectDialog(true);
                            }}
                            className="text-red-600 border-red-200 hover:bg-red-50"
                          >
                            <XCircle className="w-4 h-4 mr-1" />
                            Reject
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Rejection Dialog */}
        <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Reject {activeTab === 'books' ? 'Book' : 'Verification'}</DialogTitle>
              <DialogDescription>
                Please provide a reason for rejection. This will be shown to the author.
              </DialogDescription>
            </DialogHeader>
            <Textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Enter rejection reason..."
              className="min-h-[100px]"
            />
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowRejectDialog(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  if (activeTab === 'books') {
                    rejectBookMutation.mutate({ book: selectedItem, reason: rejectionReason });
                  } else {
                    rejectVerificationMutation.mutate({ profile: selectedItem, reason: rejectionReason });
                  }
                }}
                disabled={!rejectionReason}
                className="bg-red-600 hover:bg-red-700"
              >
                Reject
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}