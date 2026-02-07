import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/api/base44Client';
// import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { useMutation } from '@tanstack/react-query';
import { createPageUrl } from '../utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { 
  PenTool, 
  BookOpen, 
  Coins, 
  Users, 
  CheckCircle,
  ArrowRight,
  Loader2
} from 'lucide-react';
import { toast } from 'sonner';

export default function BecomeAuthor() {
  const { loading, signInWithGoogle, signOut } = useAuth();
  const [step, setStep] = useState('info'); // 'info' or 'form'
  const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

  const [formData, setFormData] = useState({
    pen_name: '',
    bio: '',
  });

  

  

  const createAuthorMutation = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error('Not authenticated');

      // 1️⃣ Update profile role
      const { error: profileError } = await supabase
        .from('profiles')
        .update({ role: 'author' })
        .eq('id', user.id);

      if (profileError) throw profileError;

      // 2️⃣ Create author profile
      const { error: authorError } = await supabase
        .from('author_profiles')
        .insert({
          user_id: user.id,
          pen_name: formData.pen_name || user.user_metadata?.full_name,
          bio: formData.bio,
        });

      if (authorError) throw authorError;
    },

    onSuccess: () => {
      toast.success('Welcome to the author community!');
      window.location.href = createPageUrl('AuthorDashboard');
    },

    onError: (err) => {
      console.error(err);
      toast.error(err.message || 'Failed to create author profile');
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createAuthorMutation.mutate();
  };



    useEffect(() => {
    const loadUser = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          window.location.href = createPageUrl('Login');
          return;
        }

        setUser(user);

        // 🔑 Check DB, not frontend flags
        const { data: profile, error } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .single();

        if (error) throw error;

        if (profile.role === 'author') {
          window.location.href = createPageUrl('AuthorDashboard');
          return;
        }

        // else → allow author signup page
      } catch (err) {
        console.error(err);
        toast.error('Authentication error');
      } finally {
        setIsLoading(false);
      }
    };

    loadUser();
  }, []);


  const benefits = [
    {
      icon: BookOpen,
      title: 'Write & Publish',
      description: 'Create chapters directly on our platform with easy-to-use writing tools.'
    },
    {
      icon: Coins,
      title: 'Earn from Your Work',
      description: 'Monetize your stories with our coin system. Keep 70% of all earnings.'
    },
    {
      icon: Users,
      title: 'Reach Readers',
      description: 'Connect with a community of readers seeking faith-inspired content.'
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-stone-400" />
      </div>
    );
  }

  if (step === 'info') {
    return (
      <div className="min-h-screen bg-stone-50">
        {/* Hero */}
        <section className="bg-gradient-to-br from-stone-800 to-stone-900 text-white py-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
            <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center mx-auto mb-6">
              <PenTool className="w-8 h-8" />
            </div>
            <h1 className="font-serif text-4xl md:text-5xl font-medium mb-6">
              Share Your Faith Through Stories
            </h1>
            <p className="text-xl text-stone-300 mb-8 max-w-2xl mx-auto">
              Join our community of Christian authors. Write, publish, and earn from your inspirational content.
            </p>
            {user ? (
              <Button 
                onClick={() => setStep('form')} 
                size="lg" 
                className="bg-white text-stone-800 hover:bg-stone-100"
              >
                Become an Author
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button 
                onClick={signInWithGoogle}
                size="lg" 
                className="bg-white text-stone-800 hover:bg-stone-100"
              >
                Sign In to Get Started
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            )}
          </div>
        </section>

        {/* Benefits */}
        <section className="py-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <h2 className="font-serif text-3xl font-medium text-center text-stone-800 mb-12">
              Why Write on FaithReads?
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              {benefits.map((benefit, index) => (
                <Card key={index} className="text-center border-0 shadow-md">
                  <CardContent className="pt-8 pb-8">
                    <div className="w-14 h-14 rounded-full bg-stone-100 flex items-center justify-center mx-auto mb-6">
                      <benefit.icon className="w-7 h-7 text-stone-700" />
                    </div>
                    <h3 className="font-medium text-xl text-stone-800 mb-3">{benefit.title}</h3>
                    <p className="text-stone-600">{benefit.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="py-20 bg-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <h2 className="font-serif text-3xl font-medium text-center text-stone-800 mb-12">
              How It Works
            </h2>
            <div className="space-y-6">
              {[
                { step: '1', title: 'Create Your Author Profile', desc: 'Set up your pen name and bio. No verification needed for free books.' },
                { step: '2', title: 'Write Your Book', desc: 'Create books and write chapters directly on our platform.' },
                { step: '3', title: 'Submit for Review', desc: 'Our team reviews content to ensure quality and alignment with our guidelines.' },
                { step: '4', title: 'Publish & Earn', desc: 'Once approved, your book goes live. Earn from chapter sales and ad revenue.' },
              ].map((item, index) => (
                <div key={index} className="flex items-start gap-6">
                  <div className="w-10 h-10 rounded-full bg-stone-800 text-white flex items-center justify-center shrink-0 font-medium">
                    {item.step}
                  </div>
                  <div>
                    <h3 className="font-medium text-lg text-stone-800 mb-1">{item.title}</h3>
                    <p className="text-stone-600">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 bg-stone-50">
          <div className="max-w-xl mx-auto px-4 sm:px-6 text-center">
            <h2 className="font-serif text-3xl font-medium text-stone-800 mb-6">
              Ready to Start Writing?
            </h2>
            {user ? (
              <Button 
                onClick={() => setStep('form')} 
                size="lg" 
                className="bg-stone-800 hover:bg-stone-900"
              >
                Create Author Profile
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button 
                onClick={signInWithGoogle}
                size="lg" 
                className="bg-stone-800 hover:bg-stone-900"
              >
                Sign In to Get Started
              </Button>
            )}
          </div>
        </section>
      </div>
    );
  }

  // Form step
  return (
    <div className="min-h-screen bg-stone-50 py-12">
      <div className="max-w-lg mx-auto px-4 sm:px-6">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-full bg-stone-100 flex items-center justify-center mx-auto mb-4">
            <PenTool className="w-8 h-8 text-stone-700" />
          </div>
          <h1 className="font-serif text-3xl font-medium text-stone-800 mb-2">Create Your Profile</h1>
          <p className="text-stone-600">Set up your author profile to start writing</p>
        </div>

        <Card>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label htmlFor="pen_name">Pen Name</Label>
                <Input
                  id="pen_name"
                  value={formData.pen_name}
                  onChange={(e) => setFormData({ ...formData, pen_name: e.target.value })}
                  placeholder={user?.full_name || 'Your author name'}
                  className="mt-2"
                />
                <p className="text-xs text-stone-500 mt-2">
                  Leave blank to use your real name: {user?.full_name}
                </p>
              </div>

              <div>
                <Label htmlFor="bio">Bio (optional)</Label>
                <Textarea
                  id="bio"
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  placeholder="Tell readers about yourself..."
                  className="mt-2 min-h-[100px]"
                />
              </div>

              <div className="p-4 bg-stone-50 rounded-xl">
                <h4 className="font-medium text-stone-800 mb-2 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  What happens next
                </h4>
                <ul className="text-sm text-stone-600 space-y-1">
                  <li>• You can start creating books immediately</li>
                  <li>• Free books can be published after review</li>
                  <li>• Paid content requires author verification</li>
                </ul>
              </div>

              <div className="flex gap-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setStep('info')}
                  className="flex-1"
                >
                  Back
                </Button>
                <Button 
                  type="submit" 
                  disabled={createAuthorMutation.isPending}
                  className="flex-1 bg-stone-800 hover:bg-stone-900"
                >
                  {createAuthorMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    'Create Profile'
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}