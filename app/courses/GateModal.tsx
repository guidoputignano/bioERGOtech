"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Lock, X } from "lucide-react";
import { AvvisoStudentiLicei } from "./AvvisoStudentiLicei";

interface GateModalProps {
  onClose: () => void;
}

export default function GateModal({ onClose }: GateModalProps) {
  const pathname = usePathname();
  const loginHref = `/auth/login?returnTo=${encodeURIComponent(pathname)}`;
  const signUpHref = `/auth/sign-up?returnTo=${encodeURIComponent(pathname)}`;

  return (
    <div
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="fixed inset-0 bg-[#171714]/65 backdrop-blur-[2px] z-[9999] flex items-center justify-center p-6"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="gate-modal-title"
        className="bg-[#FAF7F0] border border-[#DDD6C8] rounded-[6px] px-8 py-10 max-w-[440px] w-full max-h-[calc(100svh-48px)] overflow-y-auto text-center shadow-xl relative"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-3.5 right-3.5 bg-transparent border-0 p-1.5 text-[#6E6B62] hover:text-[#171714] cursor-pointer"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="w-12 h-12 rounded-[6px] bg-[#E3F1EF] text-[#00665F] flex items-center justify-center mx-auto mb-4">
          <Lock className="w-5 h-5" aria-hidden="true" />
        </div>

        <h2
          id="gate-modal-title"
          className="font-serif text-[1.5rem] font-medium text-[#171714] mb-2.5"
        >
          Create a free account to continue
        </h2>

        <p className="text-[0.92rem] text-[#525049] leading-relaxed mb-7">
          Lesson 1.1 and beyond are available to enrolled students. Join the
          program for free to access all 21+ lessons, mentor sessions, and your
          verified completion certificate.
        </p>

        <Link
          href={signUpHref}
          className="block bg-[#00665F] hover:bg-[#004E48] text-white py-3.5 px-4 rounded-[4px] text-[0.92rem] font-semibold no-underline mb-2.5 transition-colors"
        >
          Join the program for free
        </Link>

        <Link
          href={loginHref}
          className="block bg-white hover:border-[#171714] text-[#171714] py-3 px-4 rounded-[4px] border border-[#C6BEB0] text-[0.88rem] font-semibold no-underline transition-colors"
        >
          Already enrolled? Log in
        </Link>

        <div className="mt-5">
          <AvvisoStudentiLicei />
        </div>
      </div>
    </div>
  );
}
