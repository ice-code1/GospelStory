import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { ArrowLeft } from 'lucide-react';

export default function Privacy() {
  return (
    <div className="min-h-screen bg-white py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <Link to={createPageUrl('Home')} className="inline-flex items-center text-sm text-stone-600 hover:text-stone-900 mb-8">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Link>

        <h1 className="font-serif text-4xl font-medium text-stone-800 mb-8">Privacy Policy</h1>
        
        <div className="prose prose-stone max-w-none">
          <p className="text-stone-600 text-lg mb-8">
            Last updated: January 2024
          </p>

          <h2 className="font-serif text-2xl font-medium text-stone-800 mt-10 mb-4">1. Information We Collect</h2>
          <p className="text-stone-600 mb-4">
            We collect information you provide directly, including:
          </p>
          <ul className="list-disc list-inside text-stone-600 mb-4 space-y-2">
            <li>Account information (name, email, password)</li>
            <li>Profile information (pen name, bio, profile picture)</li>
            <li>Payment information (processed securely by payment providers)</li>
            <li>Content you create and publish</li>
            <li>Reading history and preferences</li>
          </ul>

          <h2 className="font-serif text-2xl font-medium text-stone-800 mt-10 mb-4">2. How We Use Information</h2>
          <p className="text-stone-600 mb-4">
            We use your information to:
          </p>
          <ul className="list-disc list-inside text-stone-600 mb-4 space-y-2">
            <li>Provide and maintain our service</li>
            <li>Process payments and author payouts</li>
            <li>Personalize your reading experience</li>
            <li>Communicate with you about your account</li>
            <li>Improve our platform</li>
          </ul>

          <h2 className="font-serif text-2xl font-medium text-stone-800 mt-10 mb-4">3. Information Sharing</h2>
          <p className="text-stone-600 mb-4">
            We do not sell your personal information. We may share information with:
          </p>
          <ul className="list-disc list-inside text-stone-600 mb-4 space-y-2">
            <li>Payment processors for transaction processing</li>
            <li>Service providers who assist our operations</li>
            <li>Law enforcement when required by law</li>
          </ul>

          <h2 className="font-serif text-2xl font-medium text-stone-800 mt-10 mb-4">4. Data Security</h2>
          <p className="text-stone-600 mb-4">
            We implement appropriate security measures to protect your information. However, no method of transmission over the Internet is 100% secure.
          </p>

          <h2 className="font-serif text-2xl font-medium text-stone-800 mt-10 mb-4">5. Your Rights</h2>
          <p className="text-stone-600 mb-4">
            You have the right to:
          </p>
          <ul className="list-disc list-inside text-stone-600 mb-4 space-y-2">
            <li>Access your personal data</li>
            <li>Correct inaccurate data</li>
            <li>Delete your account and associated data</li>
            <li>Export your data</li>
            <li>Opt out of marketing communications</li>
          </ul>

          <h2 className="font-serif text-2xl font-medium text-stone-800 mt-10 mb-4">6. Cookies</h2>
          <p className="text-stone-600 mb-4">
            We use cookies and similar technologies to maintain sessions, remember preferences, and analyze usage patterns.
          </p>

          <h2 className="font-serif text-2xl font-medium text-stone-800 mt-10 mb-4">7. AI & Content</h2>
          <p className="text-stone-600 mb-4">
            We do not use author content to train AI models without explicit consent. AI features are limited to content tagging, summaries, and search assistance.
          </p>

          <h2 className="font-serif text-2xl font-medium text-stone-800 mt-10 mb-4">8. Contact</h2>
          <p className="text-stone-600 mb-4">
            For privacy-related inquiries, contact us at privacy@faithreads.com
          </p>
        </div>
      </div>
    </div>
  );
}