import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createPageUrl } from '../utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ArrowLeft, CheckCircle, Clock, XCircle, Loader2, Shield } from 'lucide-react';
import { toast } from 'sonner';

const countries = [
  'United States', 'United Kingdom', 'Canada', 'Australia', 'Nigeria', 
  'South Africa', 'Kenya', 'Ghana', 'India', 'Philippines', 'Other'
];

const payoutMethods = [
  { value: 'bank', label: 'Bank Transfer' },
  { value: 'stripe', label: 'Stripe' },
  { value: 'paystack', label: 'Paystack' },
  { value: 'paypal', label: 'PayPal' },
];

export default function AuthorVerification() {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const [formData, setFormData] = useState({
    legal_name: '',
    country: '',
    payout_method: '',
    payout_details: {},
    accepts_copyright_terms: false,
    accepts_revenue_split: false,
    accepts_content_original: false,
  });

  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
        if (!currentUser.is_author) {
          window.location.href = createPageUrl('BecomeAuthor');
        }
      } catch (e) {
        base44.auth.redirectToLogin();
      } finally {
        setIsLoading(false);
      }
    };
    loadUser();
  }, []);

  const { data: authorProfile, isLoading: loadingProfile } = useQuery({
    queryKey: ['authorProfile', user?.id],
    queryFn: async () => {
      const profiles = await base44.entities.AuthorProfile.filter({ user_id: user.id });
      return profiles[0];
    },
    enabled: !!user?.is_author,
  });

  // Pre-fill form with existing data
  useEffect(() => {
    if (authorProfile) {
      setFormData({
        legal_name: authorProfile.legal_name || '',
        country: authorProfile.country || '',
        payout_method: authorProfile.payout_method || '',
        payout_details: authorProfile.payout_details || {},
        accepts_copyright_terms: authorProfile.accepts_copyright_terms || false,
        accepts_revenue_split: authorProfile.accepts_revenue_split || false,
        accepts_content_original: authorProfile.accepts_content_original || false,
      });
    }
  }, [authorProfile]);

  const submitMutation = useMutation({
    mutationFn: async () => {
      const updateData = {
        ...formData,
        verification_status: 'pending',
        verification_submitted_date: new Date().toISOString(),
      };

      if (authorProfile) {
        await base44.entities.AuthorProfile.update(authorProfile.id, updateData);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['authorProfile']);
      toast.success('Verification submitted!');
    },
    onError: () => {
      toast.error('Failed to submit verification');
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.legal_name || !formData.country || !formData.payout_method) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (!formData.accepts_copyright_terms || !formData.accepts_revenue_split || !formData.accepts_content_original) {
      toast.error('Please accept all required terms');
      return;
    }

    submitMutation.mutate();
  };

  if (isLoading || loadingProfile) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-stone-400" />
      </div>
    );
  }

  const verificationStatus = authorProfile?.verification_status || 'none';

  // Already verified
  if (verificationStatus === 'approved') {
    return (
      <div className="min-h-screen bg-stone-50 py-8">
        <div className="max-w-xl mx-auto px-4 sm:px-6">
          <Card className="text-center py-12">
            <CardContent>
              <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-8 h-8 text-emerald-600" />
              </div>
              <h1 className="font-serif text-2xl font-medium text-stone-800 mb-3">Verified Author</h1>
              <p className="text-stone-600 mb-6">
                Your account is verified. You can publish paid content and receive payouts.
              </p>
              <Link to={createPageUrl('AuthorDashboard')}>
                <Button className="bg-stone-800 hover:bg-stone-900">Go to Dashboard</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Pending verification
  if (verificationStatus === 'pending') {
    return (
      <div className="min-h-screen bg-stone-50 py-8">
        <div className="max-w-xl mx-auto px-4 sm:px-6">
          <Card className="text-center py-12">
            <CardContent>
              <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-6">
                <Clock className="w-8 h-8 text-amber-600" />
              </div>
              <h1 className="font-serif text-2xl font-medium text-stone-800 mb-3">Verification Pending</h1>
              <p className="text-stone-600 mb-6">
                Your verification is being reviewed. This usually takes 1-3 business days.
              </p>
              <Link to={createPageUrl('AuthorDashboard')}>
                <Button variant="outline">Back to Dashboard</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 py-8">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="mb-8">
          <Link to={createPageUrl('AuthorDashboard')} className="inline-flex items-center text-sm text-stone-600 hover:text-stone-900 mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Link>
          <h1 className="font-serif text-3xl font-medium text-stone-800 mb-2">Author Verification</h1>
          <p className="text-stone-600">Complete verification to publish paid content and receive payouts.</p>
        </div>

        {/* Rejection notice */}
        {verificationStatus === 'rejected' && (
          <Card className="mb-6 border-red-200 bg-red-50">
            <CardContent className="p-4 flex items-start gap-3">
              <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-medium text-red-800 mb-1">Verification Rejected</h3>
                <p className="text-sm text-red-700">
                  {authorProfile?.verification_rejection_reason || 'Please review and resubmit your information.'}
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        <form onSubmit={handleSubmit}>
          {/* Personal Information */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="font-serif">Personal Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label htmlFor="legal_name">Legal Full Name *</Label>
                <Input
                  id="legal_name"
                  value={formData.legal_name}
                  onChange={(e) => setFormData({ ...formData, legal_name: e.target.value })}
                  placeholder="As it appears on official documents"
                  className="mt-2"
                />
              </div>

              <div>
                <Label>Country *</Label>
                <Select 
                  value={formData.country} 
                  onValueChange={(v) => setFormData({ ...formData, country: v })}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Select your country" />
                  </SelectTrigger>
                  <SelectContent>
                    {countries.map((country) => (
                      <SelectItem key={country} value={country}>{country}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Email</Label>
                <Input
                  value={user?.email || ''}
                  disabled
                  className="mt-2 bg-stone-100"
                />
              </div>
            </CardContent>
          </Card>

          {/* Payout Information */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="font-serif">Payout Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label>Payout Method *</Label>
                <Select 
                  value={formData.payout_method} 
                  onValueChange={(v) => setFormData({ ...formData, payout_method: v })}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Select payout method" />
                  </SelectTrigger>
                  <SelectContent>
                    {payoutMethods.map((method) => (
                      <SelectItem key={method.value} value={method.value}>{method.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-stone-500 mt-2">
                  Payout details will be collected securely after verification is approved.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Legal Agreements */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="font-serif">Legal Agreements</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <Checkbox
                  id="copyright"
                  checked={formData.accepts_copyright_terms}
                  onCheckedChange={(checked) => setFormData({ ...formData, accepts_copyright_terms: checked })}
                />
                <Label htmlFor="copyright" className="text-sm leading-relaxed cursor-pointer">
                  I confirm that I own the copyright to all content I publish on this platform and grant FaithReads 
                  non-exclusive digital reading rights.
                </Label>
              </div>

              <div className="flex items-start gap-3">
                <Checkbox
                  id="revenue"
                  checked={formData.accepts_revenue_split}
                  onCheckedChange={(checked) => setFormData({ ...formData, accepts_revenue_split: checked })}
                />
                <Label htmlFor="revenue" className="text-sm leading-relaxed cursor-pointer">
                  I understand and accept the revenue split: 70% to author, 30% to platform for all paid content.
                </Label>
              </div>

              <div className="flex items-start gap-3">
                <Checkbox
                  id="original"
                  checked={formData.accepts_content_original}
                  onCheckedChange={(checked) => setFormData({ ...formData, accepts_content_original: checked })}
                />
                <Label htmlFor="original" className="text-sm leading-relaxed cursor-pointer">
                  I confirm that all content I publish is original work and does not violate any third-party rights.
                </Label>
              </div>
            </CardContent>
          </Card>

          {/* Submit */}
          <div className="flex justify-end gap-4">
            <Link to={createPageUrl('AuthorDashboard')}>
              <Button type="button" variant="outline">Cancel</Button>
            </Link>
            <Button 
              type="submit" 
              disabled={submitMutation.isPending}
              className="bg-stone-800 hover:bg-stone-900"
            >
              {submitMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Shield className="w-4 h-4 mr-2" />
                  Submit Verification
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}