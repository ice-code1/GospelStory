import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { ArrowLeft } from 'lucide-react';

export default function Copyright() {
  return (
    <div className="min-h-screen bg-white py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <Link to={createPageUrl('Home')} className="inline-flex items-center text-sm text-stone-600 hover:text-stone-900 mb-8">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Link>

        <h1 className="font-serif text-4xl font-medium text-stone-800 mb-8">Copyright & DMCA Policy</h1>
        
        <div className="prose prose-stone max-w-none">
          <p className="text-stone-600 text-lg mb-8">
            Last updated: January 2024
          </p>

          <h2 className="font-serif text-2xl font-medium text-stone-800 mt-10 mb-4">1. Copyright Ownership</h2>
          <p className="text-stone-600 mb-4">
            Authors retain full copyright ownership of all content they publish on FaithReads. By publishing, authors grant FaithReads a non-exclusive license to display and distribute the content through our platform.
          </p>

          <h2 className="font-serif text-2xl font-medium text-stone-800 mt-10 mb-4">2. Content Removal</h2>
          <p className="text-stone-600 mb-4">
            Authors may remove their content from FaithReads at any time. However, chapters that have been purchased by readers will remain accessible to those purchasers.
          </p>

          <h2 className="font-serif text-2xl font-medium text-stone-800 mt-10 mb-4">3. DMCA Notice</h2>
          <p className="text-stone-600 mb-4">
            If you believe your copyrighted work has been infringed, please send a DMCA notice to dmca@faithreads.com with:
          </p>
          <ul className="list-disc list-inside text-stone-600 mb-4 space-y-2">
            <li>Your physical or electronic signature</li>
            <li>Identification of the copyrighted work</li>
            <li>Identification of the infringing material with enough detail to locate it</li>
            <li>Your contact information</li>
            <li>A statement of good faith belief that the use is unauthorized</li>
            <li>A statement under penalty of perjury that the information is accurate</li>
          </ul>

          <h2 className="font-serif text-2xl font-medium text-stone-800 mt-10 mb-4">4. Counter-Notice</h2>
          <p className="text-stone-600 mb-4">
            If you believe your content was wrongly removed, you may submit a counter-notice with your contact information, identification of the removed material, a statement under penalty of perjury, and your consent to federal court jurisdiction.
          </p>

          <h2 className="font-serif text-2xl font-medium text-stone-800 mt-10 mb-4">5. Repeat Infringers</h2>
          <p className="text-stone-600 mb-4">
            We will terminate accounts of users who are determined to be repeat infringers.
          </p>

          <h2 className="font-serif text-2xl font-medium text-stone-800 mt-10 mb-4">6. Platform Content</h2>
          <p className="text-stone-600 mb-4">
            FaithReads branding, design, and platform features are owned by FaithReads. User-generated content is owned by respective authors.
          </p>

          <h2 className="font-serif text-2xl font-medium text-stone-800 mt-10 mb-4">7. Contact</h2>
          <p className="text-stone-600 mb-4">
            For copyright inquiries: dmca@faithreads.com
          </p>
        </div>
      </div>
    </div>
  );
}