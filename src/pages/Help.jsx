import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { 
  Search, 
  BookOpen, 
  Coins, 
  PenTool, 
  CreditCard,
  Mail,
  ArrowLeft
} from 'lucide-react';

const faqs = {
  readers: [
    {
      question: 'How do I purchase coins?',
      answer: 'Go to your Wallet page and select a coin package. We accept major credit cards and digital payment methods. Coins are added to your account instantly after purchase.'
    },
    {
      question: 'Can I get a refund for coins?',
      answer: 'Coin purchases are non-refundable. However, if you experience technical issues that prevent you from using purchased coins, please contact support.'
    },
    {
      question: 'How do I unlock a chapter?',
      answer: 'When you reach a locked chapter, click "Unlock" and confirm the purchase. The coins will be deducted from your wallet, and you\'ll have permanent access to that chapter.'
    },
    {
      question: 'Are unlocked chapters permanent?',
      answer: 'Yes! Once you unlock a chapter, it\'s yours forever. You can re-read it anytime without additional payment.'
    },
    {
      question: 'How do reading preferences work?',
      answer: 'While reading, tap the settings icon to adjust font size, theme (light/sepia/dark), and line spacing. Your preferences are saved automatically.'
    }
  ],
  authors: [
    {
      question: 'How do I become an author?',
      answer: 'Click "Become an Author" and create your profile. You can start writing immediately. For paid content, you\'ll need to complete verification.'
    },
    {
      question: 'When do I need verification?',
      answer: 'Verification is required to publish paid content or receive payouts. Free books can be published without verification. Complete verification in your Author Dashboard.'
    },
    {
      question: 'What is the revenue split?',
      answer: 'Authors receive 70% of all coin earnings from chapter sales. For ad-supported free books, revenue is split 60% to authors, 40% to platform.'
    },
    {
      question: 'How often are payouts processed?',
      answer: 'Payouts are processed monthly for verified authors who have reached the minimum threshold of $50 in earnings.'
    },
    {
      question: 'How long does content review take?',
      answer: 'We review submitted books within 1-3 business days. You\'ll receive notification when your book is approved or if changes are needed.'
    }
  ],
  payments: [
    {
      question: 'What payment methods do you accept?',
      answer: 'We accept major credit cards (Visa, Mastercard, American Express), PayPal, and regional payment methods depending on your location.'
    },
    {
      question: 'Is my payment information secure?',
      answer: 'Yes. We use industry-standard encryption and never store your full card details. Payments are processed through secure payment providers.'
    },
    {
      question: 'How do author payouts work?',
      answer: 'Verified authors can receive payouts via bank transfer, Stripe, PayPal, or Paystack depending on their region. Minimum payout threshold is $50.'
    }
  ]
};

const categories = [
  { id: 'readers', label: 'For Readers', icon: BookOpen },
  { id: 'authors', label: 'For Authors', icon: PenTool },
  { id: 'payments', label: 'Payments', icon: CreditCard },
];

export default function Help() {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('readers');

  const filteredFaqs = search
    ? Object.values(faqs).flat().filter(faq => 
        faq.question.toLowerCase().includes(search.toLowerCase()) ||
        faq.answer.toLowerCase().includes(search.toLowerCase())
      )
    : faqs[activeCategory];

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Hero */}
      <div className="bg-white border-b border-stone-200 py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <h1 className="font-serif text-4xl font-medium text-stone-800 mb-4">How can we help?</h1>
          <p className="text-lg text-stone-600 mb-8">
            Find answers to common questions or contact our support team
          </p>
          <div className="relative max-w-xl mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search for help..."
              className="pl-12 h-12 text-lg"
            />
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        {/* Categories */}
        {!search && (
          <div className="flex gap-4 mb-8 flex-wrap">
            {categories.map((cat) => (
              <Button
                key={cat.id}
                variant={activeCategory === cat.id ? 'default' : 'outline'}
                onClick={() => setActiveCategory(cat.id)}
                className={`gap-2 ${activeCategory === cat.id ? 'bg-stone-800' : ''}`}
              >
                <cat.icon className="w-4 h-4" />
                {cat.label}
              </Button>
            ))}
          </div>
        )}

        {/* FAQs */}
        <Card>
          <CardContent className="p-0">
            <Accordion type="single" collapsible className="w-full">
              {filteredFaqs.map((faq, index) => (
                <AccordionItem key={index} value={`item-${index}`}>
                  <AccordionTrigger className="px-6 hover:no-underline hover:bg-stone-50">
                    <span className="text-left font-medium text-stone-800">{faq.question}</span>
                  </AccordionTrigger>
                  <AccordionContent className="px-6 pb-6 text-stone-600">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>

        {filteredFaqs.length === 0 && (
          <div className="text-center py-12">
            <p className="text-stone-500">No results found for "{search}"</p>
          </div>
        )}

        {/* Contact CTA */}
        <div className="mt-12 text-center bg-white rounded-2xl border border-stone-200 p-8">
          <Mail className="w-12 h-12 text-stone-400 mx-auto mb-4" />
          <h2 className="font-serif text-2xl font-medium text-stone-800 mb-2">Still need help?</h2>
          <p className="text-stone-600 mb-6">Our support team is here to assist you</p>
          <Link to={createPageUrl('Contact')}>
            <Button className="bg-stone-800 hover:bg-stone-900">
              Contact Support
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}