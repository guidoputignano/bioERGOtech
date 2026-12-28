import Link from "next/link";
import type { Metadata } from "next";
import { Check } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "Thank You",
  description: "Thank you for contacting Fondazione bioERGOtech ETS.",
  robots: { index: false, follow: true },
  alternates: { canonical: "/contact/thank-you" },
};

export default function ContactThankYouPage() {
  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#171714]">
      <Navbar />
      <main className="pt-32 pb-20 px-6 min-h-[75vh] flex items-center justify-center">
        <div className="max-w-md w-full bg-white border border-[#DDD6C8] rounded-[6px] p-9 text-center">
          <div className="w-14 h-14 bg-[#E3F1EF] rounded-[6px] flex items-center justify-center mx-auto mb-6">
            <Check className="w-7 h-7 text-[#00665F]" aria-hidden="true" />
          </div>

          <h1 className="font-serif text-[2rem] font-medium text-[#171714] mb-3">
            Message sent
          </h1>
          <p className="text-[#525049] text-[1rem] mb-2 leading-relaxed">
            Thank you for writing to Fondazione bioERGOtech ETS.
          </p>
          <p className="text-[#6E6B62] text-[0.88rem] mb-8">
            We have received your message and will reply within 1 to 2 business days.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/courses/agentic-ai" className="btn-primary">
              Explore the AI Course
            </Link>
            <Link href="/" className="btn-outline">
              Back to home
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
