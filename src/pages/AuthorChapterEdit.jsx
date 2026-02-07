import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createPageUrl } from '../utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function AuthorChapterEdit() {
  const urlParams = new URLSearchParams(window.location.search);
  const bookId = urlParams.get('bookId');
  const chapterId = urlParams.get('chapterId');
  const isEditing = !!chapterId;

  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authorProfile, setAuthorProfile] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    content: '',
  });

  useEffect(() => {
    const loadUser = async () => {
      const { data: { user }, error } = await supabase.auth.getUser();

      if (error || !user) {
        window.location.href = createPageUrl('Login');
        return;
      }

      setUser(user);

      const { data: profile } = await supabase
        .from('author_profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (!profile) {
        window.location.href = createPageUrl('BecomeAuthor');
        return;
      }

      setAuthorProfile(profile);
      setIsLoading(false);
    };

    loadUser();
  }, []);

  // Fetch book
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

  // Fetch chapter if editing
  const { data: chapter, isLoading: loadingChapter } = useQuery({
    queryKey: ['chapter', chapterId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('chapters')
        .select('*')
        .eq('id', chapterId)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: isEditing,
  });

  // Fetch all chapters for counting chapter numbers
  const { data: chapters = [] } = useQuery({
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

  // Load chapter data into form
  useEffect(() => {
    if (chapter) {
      setFormData({
        title: chapter.title || '',
        content: chapter.content || '',
      });
    }
  }, [chapter]);

  const countWords = (text) =>
    text.trim().split(/\s+/).filter((word) => word.length > 0).length;

  // Save mutation
  const saveMutation = useMutation({
    mutationFn: async () => {
      setIsSaving(true);
      const word_count = countWords(formData.content);

      if (isEditing) {
        const { error } = await supabase
          .from('chapters')
          .update({
            title: formData.title,
            content: formData.content,
            word_count,
          })
          .eq('id', chapterId);
        if (error) throw error;
      } else {
        const nextChapterNumber = (chapters?.length || 0) + 1;

        const { error } = await supabase.from('chapters').insert({
          book_id: bookId,
          title: formData.title,
          content: formData.content,
          chapter_number: nextChapterNumber,
          word_count,
          status: 'draft',
          author_id: user.id,
        });
        if (error) throw error;

        // Update total_chapters on book
        await supabase.from('books').update({
          total_chapters: nextChapterNumber,
        }).eq('id', bookId);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['bookChapters', bookId]);
      queryClient.invalidateQueries(['book', bookId]);
      toast.success(isEditing ? 'Chapter saved!' : 'Chapter created!');
      window.location.href = createPageUrl('AuthorBookEdit') + `?id=${bookId}`;
    },
    onError: () => {
      toast.error('Failed to save chapter');
    },
    onSettled: () => setIsSaving(false),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title) {
      toast.error('Please enter a chapter title');
      return;
    }
    saveMutation.mutate();
  };

  // Auto-save every 30s
  useEffect(() => {
    if (!isEditing || !formData.content) return;

    const autoSave = setInterval(() => {
      if (formData.title && formData.content) {
        saveMutation.mutate();
      }
    }, 30000);

    return () => clearInterval(autoSave);
  }, [formData, isEditing]);

  if (isLoading || (isEditing && loadingChapter) || loadingBook) {
    return (
      <div className="min-h-screen bg-stone-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <Skeleton className="h-10 w-64 mb-8" />
          <Skeleton className="h-96 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  const wordCount = countWords(formData.content);

      if (!authorProfile) {
      return null; // redirect already happened
    }

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-stone-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link 
              to={createPageUrl('AuthorBookEdit') + `?id=${bookId}`}
              className="flex items-center text-sm text-stone-600 hover:text-stone-900"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Link>
            <span className="text-sm text-stone-600">{book?.title}</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-stone-500">{wordCount.toLocaleString()} words</span>
            <Button
              onClick={handleSubmit}
              disabled={isSaving}
              className="bg-stone-800 hover:bg-stone-900"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Save
                </>
              )}
            </Button>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <form onSubmit={handleSubmit}>
          <Card>
            <CardContent className="p-6 md:p-8 space-y-6">
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium text-stone-500">
                  Chapter {isEditing ? chapter?.chapter_number : chapters.length + 1}
                </span>
              </div>

              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Chapter Title"
                className="text-2xl font-serif font-medium border-0 border-b rounded-none px-0 focus-visible:ring-0 focus-visible:border-stone-800"
              />

              <Textarea
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                placeholder="Start writing your chapter..."
                className="min-h-[500px] text-lg leading-relaxed resize-none border-0 focus-visible:ring-0 p-0"
              />
            </CardContent>
          </Card>

          <div className="mt-6 text-sm text-stone-500">
            <p>
              <strong>Tip:</strong> Your chapter will be saved as a draft. You can submit it for review when ready.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
