import React, { useState, useEffect } from 'react';
import {supabase } from '@/api/base44Client';
import { useMutation } from '@tanstack/react-query';
import { createPageUrl } from '../utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { BookOpen, Upload, X, Loader2, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';

const categories = [
  { value: 'fiction', label: 'Fiction' },
  { value: 'devotional', label: 'Devotional' },
  { value: 'biography', label: 'Biography' },
  { value: 'theology', label: 'Theology' },
  { value: 'self_help', label: 'Self Help' },
  { value: 'poetry', label: 'Poetry' },
  { value: 'children', label: 'Children' },
  { value: 'young_adult', label: 'Young Adult' },
  { value: 'romance', label: 'Romance' },
  { value: 'mystery', label: 'Mystery' },
  { value: 'historical', label: 'Historical' },
];

export default function AuthorBookNew() {
  const [user, setUser] = useState(null);
  const [authorProfile, setAuthorProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [coverImage, setCoverImage] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    book_type: 'fully_free',
    free_chapters: 3,
    price_per_chapter: 5,
    ads_enabled: false,
  });

  useEffect(() => {
    const loadUser = async () => {
      try {
        // 1️⃣ Get authenticated user from Supabase
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
          window.location.href = createPageUrl('Login');
          return;
        }

        setUser(user);

        // 2️⃣ Check profile + role
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('id, role')
          .eq('id', user.id)
          .single();

        if (profileError || profile.role !== 'author') {
          window.location.href = createPageUrl('BecomeAuthor');
          return;
        }

        // 3️⃣ Load author profile
        const { data: authorProfile, error: authorError } = await supabase
          .from('author_profiles')
          .select('*')
          .eq('user_id', user.id)
          .single();

        if (authorError) {
          throw authorError;
        }

        setAuthorProfile(authorProfile);
      } catch (err) {
        console.error(err);
        window.location.href = createPageUrl('Login');
      } finally {
        setIsLoading(false);
      }
    };

    loadUser();
  }, []);


    const handleCoverUpload = async (e) => {
      const file = e.target.files?.[0];
      if (!file || !user) return;

      setIsUploading(true);

      try {
        const fileExt = file.name.split('.').pop();
        const fileName = `${user.id}/${Date.now()}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('book-covers')
          .upload(fileName, file, { upsert: true });

        if (uploadError) throw uploadError;

        const { data } = supabase.storage
          .from('book-covers')
          .getPublicUrl(fileName);

        setCoverImage(data.publicUrl);
        toast.success('Cover uploaded');
      } catch (err) {
        console.error(err);
        toast.error('Failed to upload cover');
      } finally {
        setIsUploading(false);
      }
    };


  const createMutation = useMutation({
    mutationFn: async () => {
      if (!authorProfile) throw new Error('Author profile missing');

      const slug = formData.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

      const bookData = {
        title: formData.title,
        description: formData.description,
        category: formData.category,
        book_type: formData.book_type,
        slug,
        cover_image: coverImage,
        author_id: user.id,
        author_name: authorProfile.pen_name,
        free_chapters:
          formData.book_type === 'partially_paid'
            ? formData.free_chapters
            : 0,
        price_per_chapter:
          formData.book_type !== 'fully_free'
            ? formData.price_per_chapter
            : 0,
        ads_enabled:
          formData.book_type === 'fully_free'
            ? formData.ads_enabled
            : false,
        status: 'draft',
      };

      const { data, error } = await supabase
        .from('books')
        .insert(bookData)
        .select()
        .single();

      if (error) throw error;
      return data;
    },

    onSuccess: (book) => {
      toast.success('Book created!');
      window.location.href =
        createPageUrl('AuthorBookEdit') + `?id=${book.id}`;
    },

    onError: (err) => {
      console.error(err);
      toast.error(err.message || 'Failed to create book');
    },
  });


  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title || !formData.category) {
      toast.error('Please fill in required fields');
      return;
    }
    createMutation.mutate();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-stone-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="mb-8">
          <Link to={createPageUrl('AuthorDashboard')} className="inline-flex items-center text-sm text-stone-600 hover:text-stone-900 mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Link>
          <h1 className="font-serif text-3xl font-medium text-stone-800">Create New Book</h1>
          <p className="text-stone-600 mt-2">Set up your book details. You can add chapters after creating the book.</p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Basic Info */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="font-serif">Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Cover Upload */}
              <div>
                <Label className="mb-3 block">Cover Image</Label>
                <div className="flex items-start gap-4">
                  <div className="w-32 h-44 rounded-xl border-2 border-dashed border-stone-300 flex items-center justify-center bg-stone-50 overflow-hidden">
                    {coverImage ? (
                      <img src={coverImage} alt="Cover" className="w-full h-full object-cover" />
                    ) : (
                      <BookOpen className="w-8 h-8 text-stone-400" />
                    )}
                  </div>
                  <div className="flex-1">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCoverUpload}
                      className="hidden"
                      id="cover-upload"
                    />
                    <label htmlFor="cover-upload">
                      <Button type="button" variant="outline" asChild disabled={isUploading}>
                        <span>
                          {isUploading ? (
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          ) : (
                            <Upload className="w-4 h-4 mr-2" />
                          )}
                          Upload Cover
                        </span>
                      </Button>
                    </label>
                    {coverImage && (
                      <Button 
                        type="button" 
                        variant="ghost" 
                        size="sm" 
                        className="ml-2 text-red-500"
                        onClick={() => setCoverImage(null)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    )}
                    <p className="text-xs text-stone-500 mt-2">Recommended: 600x900px, JPG or PNG</p>
                  </div>
                </div>
              </div>

              {/* Title */}
              <div>
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Enter your book title"
                  className="mt-2"
                />
              </div>

              {/* Description */}
              <div>
                <Label htmlFor="description">Synopsis / Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="What's your book about?"
                  className="mt-2 min-h-[120px]"
                />
              </div>

              {/* Category */}
              <div>
                <Label>Category *</Label>
                <Select 
                  value={formData.category} 
                  onValueChange={(v) => setFormData({ ...formData, category: v })}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.value} value={cat.value}>
                        {cat.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Monetization */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="font-serif">Monetization</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Book Type */}
              <div>
                <Label>Book Type *</Label>
                <Select 
                  value={formData.book_type} 
                  onValueChange={(v) => setFormData({ ...formData, book_type: v })}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="fully_free">Fully Free - All chapters free</SelectItem>
                    <SelectItem value="partially_paid">Partially Paid - Some chapters free</SelectItem>
                    <SelectItem value="fully_paid">Fully Paid - All chapters paid</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Free Chapters (for partially paid) */}
              {formData.book_type === 'partially_paid' && (
                <div>
                  <Label htmlFor="free_chapters">Number of Free Chapters</Label>
                  <Input
                    id="free_chapters"
                    type="number"
                    min="1"
                    value={formData.free_chapters}
                    onChange={(e) => setFormData({ ...formData, free_chapters: parseInt(e.target.value) || 1 })}
                    className="mt-2 w-32"
                  />
                </div>
              )}

              {/* Price per Chapter */}
              {formData.book_type !== 'fully_free' && (
                <div>
                  <Label htmlFor="price">Price per Paid Chapter (coins)</Label>
                  <Input
                    id="price"
                    type="number"
                    min="1"
                    value={formData.price_per_chapter}
                    onChange={(e) => setFormData({ ...formData, price_per_chapter: parseInt(e.target.value) || 1 })}
                    className="mt-2 w-32"
                  />
                  <p className="text-xs text-stone-500 mt-2">You earn 70% of each chapter sale</p>
                </div>
              )}

              {/* Ads (for fully free) */}
              {formData.book_type === 'fully_free' && (
                <div className="flex items-center justify-between p-4 bg-stone-50 rounded-xl">
                  <div>
                    <Label className="text-base">Enable Ads</Label>
                    <p className="text-sm text-stone-500 mt-1">
                      Show non-intrusive ads and earn from impressions
                    </p>
                  </div>
                  <Switch
                    checked={formData.ads_enabled}
                    onCheckedChange={(checked) => setFormData({ ...formData, ads_enabled: checked })}
                  />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Submit */}
          <div className="flex justify-end gap-4">
            <Link to={createPageUrl('AuthorDashboard')}>
              <Button type="button" variant="outline">Cancel</Button>
            </Link>
            <Button 
              type="submit" 
              disabled={createMutation.isPending}
              className="bg-stone-800 hover:bg-stone-900"
            >
              {createMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                'Create Book'
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}