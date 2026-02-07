import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, CheckCircle, XCircle, AlertCircle, ArrowRight } from 'lucide-react';

export default function AuthorGuidelines() {
  return (
    <div className="min-h-screen bg-stone-50">
      {/* Hero */}
      <div className="bg-white border-b border-stone-200 py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <Link to={createPageUrl('Home')} className="inline-flex items-center text-sm text-stone-600 hover:text-stone-900 mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Link>
          <h1 className="font-serif text-4xl font-medium text-stone-800 mb-4">Content Guidelines</h1>
          <p className="text-lg text-stone-600">
            FaithReads is a platform for faith-inspired stories. These guidelines ensure our content aligns with our mission to nourish souls through storytelling.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        {/* What We Accept */}
        <section className="mb-12">
          <h2 className="font-serif text-2xl font-medium text-stone-800 mb-6 flex items-center gap-3">
            <CheckCircle className="w-6 h-6 text-emerald-600" />
            What We Welcome
          </h2>
          <div className="grid gap-4">
            {[
              {
                title: 'Christian Fiction',
                desc: 'Novels that explore faith themes through compelling narratives—romance, mystery, historical, sci-fi, and more.'
              },
              {
                title: 'Devotionals & Bible Studies',
                desc: 'Daily devotionals, Bible study guides, and spiritual growth content.'
              },
              {
                title: 'Inspirational Non-Fiction',
                desc: 'Memoirs, testimonies, self-help, and motivational content grounded in faith.'
              },
              {
                title: 'Youth & Children Content',
                desc: 'Age-appropriate stories that teach biblical values and inspire young readers.'
              },
              {
                title: 'Poetry & Reflections',
                desc: 'Faith-inspired poetry, prayers, and meditative writings.'
              }
            ].map((item, i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <h3 className="font-medium text-stone-800 mb-1">{item.title}</h3>
                  <p className="text-sm text-stone-600">{item.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* What We Don't Accept */}
        <section className="mb-12">
          <h2 className="font-serif text-2xl font-medium text-stone-800 mb-6 flex items-center gap-3">
            <XCircle className="w-6 h-6 text-red-600" />
            Content Restrictions
          </h2>
          <div className="bg-red-50 border border-red-100 rounded-xl p-6">
            <ul className="space-y-3">
              {[
                'Explicit sexual content or erotica',
                'Gratuitous violence or gore',
                'Hate speech, discrimination, or bigotry',
                'Content promoting non-Christian religions as true paths to salvation',
                'Occult practices presented positively (witchcraft, divination, etc.)',
                'Blasphemy or mocking of Christian faith',
                'Plagiarized or copyright-infringing content',
                'Content that sexualizes minors in any way'
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-red-800">
                  <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span className="text-sm">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Guidelines for Sensitive Topics */}
        <section className="mb-12">
          <h2 className="font-serif text-2xl font-medium text-stone-800 mb-6 flex items-center gap-3">
            <AlertCircle className="w-6 h-6 text-amber-600" />
            Handling Sensitive Topics
          </h2>
          <p className="text-stone-600 mb-4">
            We understand that powerful stories sometimes address difficult topics. Here's how to handle them appropriately:
          </p>
          <div className="space-y-4">
            {[
              {
                topic: 'Violence & Conflict',
                guidance: 'Action and conflict are acceptable when serving the story. Avoid glorifying violence or including gratuitous graphic descriptions.'
              },
              {
                topic: 'Romance & Relationships',
                guidance: 'Romantic elements are welcome. Keep physical intimacy at a "closed door" level—fade to black before explicit content.'
              },
              {
                topic: 'Addiction & Mental Health',
                guidance: 'These topics can be addressed with sensitivity, showing realistic struggles while offering hope and redemption.'
              },
              {
                topic: 'Doubt & Questioning',
                guidance: 'Characters experiencing doubt is realistic. Stories should ultimately point toward faith and hope.'
              }
            ].map((item, i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <h3 className="font-medium text-stone-800 mb-1">{item.topic}</h3>
                  <p className="text-sm text-stone-600">{item.guidance}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Quality Standards */}
        <section className="mb-12">
          <h2 className="font-serif text-2xl font-medium text-stone-800 mb-6">Quality Standards</h2>
          <div className="prose prose-stone max-w-none">
            <ul className="list-disc list-inside text-stone-600 space-y-2">
              <li>Content should be professionally written with proper grammar and spelling</li>
              <li>Stories should have clear structure and pacing</li>
              <li>Characters should be developed and relatable</li>
              <li>Content should provide value to readers</li>
              <li>Titles and descriptions should accurately represent content</li>
            </ul>
          </div>
        </section>

        {/* Review Process */}
        <section className="mb-12">
          <h2 className="font-serif text-2xl font-medium text-stone-800 mb-6">Review Process</h2>
          <div className="bg-stone-100 rounded-xl p-6">
            <ol className="space-y-4">
              {[
                'Submit your book for review when ready',
                'Our team reviews content within 1-3 business days',
                'If approved, your book goes live immediately',
                'If changes needed, you\'ll receive specific feedback',
                'Resubmit after making requested changes'
              ].map((step, i) => (
                <li key={i} className="flex items-start gap-4">
                  <span className="w-6 h-6 rounded-full bg-stone-800 text-white flex items-center justify-center text-sm shrink-0">
                    {i + 1}
                  </span>
                  <span className="text-stone-700 pt-0.5">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* CTA */}
        <section className="text-center py-8">
          <h2 className="font-serif text-2xl font-medium text-stone-800 mb-4">Ready to Start Writing?</h2>
          <Link to={createPageUrl('BecomeAuthor')}>
            <Button size="lg" className="bg-stone-800 hover:bg-stone-900">
              Become an Author
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </section>
      </div>
    </div>
  );
}