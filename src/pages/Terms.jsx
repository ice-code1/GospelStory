import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { ArrowLeft } from 'lucide-react';

export default function Terms() {
  return (
    <div className="min-h-screen bg-white py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <Link to={createPageUrl('Home')} className="inline-flex items-center text-sm text-stone-600 hover:text-stone-900 mb-8">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Link>

        <h1 className="font-serif text-4xl font-medium text-stone-800 mb-8">Terms of Service</h1>
        
        <div className="prose prose-stone max-w-none">
          <p className="text-stone-600 text-lg mb-8">
            Last updated: January 2024
          </p>

          <h2 className="font-serif text-2xl font-medium text-stone-800 mt-10 mb-4">1. Acceptance of Terms</h2>
          <p className="text-stone-600 mb-4">
            By accessing or using FaithReads, you agree to be bound by these Terms of Service and all applicable laws and regulations. If you do not agree with any of these terms, you are prohibited from using this service.
          </p>

          <h2 className="font-serif text-2xl font-medium text-stone-800 mt-10 mb-4">2. User Accounts</h2>
          <p className="text-stone-600 mb-4">
            When you create an account with us, you must provide accurate, complete, and current information. You are responsible for safeguarding your account credentials and for any activities under your account.
          </p>

          <h2 className="font-serif text-2xl font-medium text-stone-800 mt-10 mb-4">3. Reader Terms</h2>
          <p className="text-stone-600 mb-4">
            As a reader, you may:
          </p>
          <ul className="list-disc list-inside text-stone-600 mb-4 space-y-2">
            <li>Access and read published content on the platform</li>
            <li>Purchase coins to unlock paid chapters</li>
            <li>Save bookmarks and track your reading progress</li>
            <li>Share content through provided sharing features</li>
          </ul>
          <p className="text-stone-600 mb-4">
            You may not:
          </p>
          <ul className="list-disc list-inside text-stone-600 mb-4 space-y-2">
            <li>Reproduce, distribute, or create derivative works from content</li>
            <li>Circumvent payment systems or access paid content without purchase</li>
            <li>Use automated systems to access the service</li>
          </ul>

          <h2 className="font-serif text-2xl font-medium text-stone-800 mt-10 mb-4">4. Author Terms</h2>
          <p className="text-stone-600 mb-4">
            As an author, you retain full copyright ownership of your content. By publishing on FaithReads, you grant us a non-exclusive, worldwide license to:
          </p>
          <ul className="list-disc list-inside text-stone-600 mb-4 space-y-2">
            <li>Display your content to users on our platform</li>
            <li>Promote your content through our marketing channels</li>
            <li>Process payments and distribute earnings according to our revenue share</li>
          </ul>
          <p className="text-stone-600 mb-4">
            You may remove your content at any time. Previously purchased chapters will remain accessible to purchasers.
          </p>

          <h2 className="font-serif text-2xl font-medium text-stone-800 mt-10 mb-4">5. Content Guidelines</h2>
          <p className="text-stone-600 mb-4">
            All content must align with our faith-based mission. Content must not contain:
          </p>
          <ul className="list-disc list-inside text-stone-600 mb-4 space-y-2">
            <li>Explicit sexual content or gratuitous violence</li>
            <li>Hate speech or discrimination</li>
            <li>Plagiarized or copyright-infringing material</li>
            <li>Content that contradicts core Christian values</li>
          </ul>

          <h2 className="font-serif text-2xl font-medium text-stone-800 mt-10 mb-4">6. Payments & Refunds</h2>
          <p className="text-stone-600 mb-4">
            Coin purchases are non-refundable except as required by law. Unlocked chapters are permanently accessible. Author payouts are processed according to our payment schedule after reaching minimum thresholds.
          </p>

          <h2 className="font-serif text-2xl font-medium text-stone-800 mt-10 mb-4">7. Termination</h2>
          <p className="text-stone-600 mb-4">
            We reserve the right to terminate or suspend accounts that violate these terms. Upon termination, your right to access the service ceases immediately.
          </p>

          <h2 className="font-serif text-2xl font-medium text-stone-800 mt-10 mb-4">8. Contact</h2>
          <p className="text-stone-600 mb-4">
            For questions about these Terms, please contact us at legal@faithreads.com
          </p>
        </div>
      </div>
    </div>
  );
}