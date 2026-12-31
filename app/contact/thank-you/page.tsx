import Link from 'next/link';
import type { Metadata } from 'next';
import { Navbar } from '@/components/navbar';
import { SiteFooter } from '@/components/site-footer';

export const metadata: Metadata = {
  title: 'Thank You',
  description: 'Thank you for contacting the bioERGOtech Foundation.',
  robots: { index: false, follow: true },
  alternates: { canonical: '/contact/thank-you' },
};

export default function ContactThankYouPage() {
  return (
    <>
    <Navbar />
    <main className="min-h-screen bg-[#F8FAFB] flex items-center justify-center px-4 pt-20">
      <div className="max-w-md w-full text-center">

        {/* Success Icon */}
        <div className="w-20 h-20 bg-[#2EC4B6]/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10 text-[#2EC4B6]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <h1 className="text-3xl font-bold text-[#1A2332] mb-3">Message sent</h1>
        <p className="text-[#4A5568] text-lg mb-2">
          Thank you for reaching out to the bioERGOtech Foundation.
        </p>
        <p className="text-[#718096] text-sm mb-8">
          We have received your message and will get back to you within 1 to 2 business days.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/programmes"
            className="bg-[#1A2332] hover:bg-[#1A9E92] text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 text-sm"
          >
            Explore our programmes
          </Link>
          <Link
            href="/"
            className="border border-[#E2E8F0] hover:border-[#2EC4B6] text-[#1A2332] font-semibold py-3 px-6 rounded-lg transition-all duration-200 text-sm"
          >
            Back to home
          </Link>
        </div>
      </div>
    </main>
    <SiteFooter />
    </>
  );
}
