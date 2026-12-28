'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Navbar } from '@/components/navbar';
import { SiteFooter } from '@/components/site-footer';
import { ArrowLeft, ArrowRight, Globe, Loader2, Mail, MapPin } from 'lucide-react';

interface FormData {
  name: string;
  email: string;
  organisation: string;
  subject: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

export default function ContactPage() {
  const router = useRouter();
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    organisation: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    if (!formData.subject.trim()) newErrors.subject = 'Subject is required';
    if (!formData.message.trim()) {
      newErrors.message = 'Message is required';
    } else if (formData.message.trim().length < 20) {
      newErrors.message = 'Message must be at least 20 characters';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setSubmitError('');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to send message');
      }

      router.push('/contact/thank-you');
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Something went wrong. Please try again or email us directly at info@bioergotech.org'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#171714]">
      <Navbar />

      <main className="pt-32 pb-20 px-6">
        <div className="max-w-[740px] mx-auto">
          {/* Header */}
          <div className="mb-10">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-[0.86rem] font-semibold text-[#00665F] hover:underline mb-6"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back to home</span>
            </Link>
            <p className="font-mono text-[0.72rem] uppercase tracking-[0.08em] text-[#A33A20] mb-3">
              Correspondence
            </p>
            <h1 className="font-serif text-[2.4rem] sm:text-[3rem] font-medium text-[#171714] leading-[1.1] mb-3">
              Get in touch
            </h1>
            <p className="text-[1.02rem] text-[#525049] leading-relaxed m-0">
              Questions about the Agentic AI course, student programmes, research
              collaborations, or partnerships are all welcome.
            </p>
          </div>

          {/* Contact Info Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
            {[
              { icon: Mail, label: 'Email', value: 'info@bioergotech.org' },
              { icon: Globe, label: 'Website', value: 'www.bioergotech.org' },
              { icon: MapPin, label: 'Location', value: 'Taranto, Italy' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="bg-white rounded-[6px] p-4 border border-[#DDD6C8] flex items-start gap-3"
                >
                  <Icon className="w-4 h-4 text-[#00665F] shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <p className="font-mono text-[0.68rem] text-[#6E6B62] uppercase tracking-[0.06em] m-0">
                      {item.label}
                    </p>
                    <p className="text-[0.88rem] text-[#171714] font-medium mt-0.5 mb-0">
                      {item.value}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Form Card */}
          <div className="bg-white rounded-[6px] border border-[#DDD6C8] p-7 sm:p-9">
            <div className="space-y-6">
              {/* Name + Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[0.84rem] font-semibold text-[#171714] mb-1.5">
                    Full Name <span className="text-[#A33A20]">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Your full name"
                    className={`w-full px-3.5 py-2.5 rounded-[4px] border text-[#171714] placeholder-[#8C8980] text-[0.9rem] transition-colors outline-none focus:ring-2 focus:ring-[#00665F]/20 ${
                      errors.name
                        ? 'border-[#A33A20] bg-[#F9EAE5]/40'
                        : 'border-[#C6BEB0] bg-[#FAF7F0]/50 focus:border-[#00665F] focus:bg-white'
                    }`}
                  />
                  {errors.name && <p className="text-[#A33A20] text-xs mt-1">{errors.name}</p>}
                </div>

                <div>
                  <label className="block text-[0.84rem] font-semibold text-[#171714] mb-1.5">
                    Email Address <span className="text-[#A33A20]">*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="your@email.com"
                    className={`w-full px-3.5 py-2.5 rounded-[4px] border text-[#171714] placeholder-[#8C8980] text-[0.9rem] transition-colors outline-none focus:ring-2 focus:ring-[#00665F]/20 ${
                      errors.email
                        ? 'border-[#A33A20] bg-[#F9EAE5]/40'
                        : 'border-[#C6BEB0] bg-[#FAF7F0]/50 focus:border-[#00665F] focus:bg-white'
                    }`}
                  />
                  {errors.email && <p className="text-[#A33A20] text-xs mt-1">{errors.email}</p>}
                </div>
              </div>

              {/* Organisation */}
              <div>
                <label className="block text-[0.84rem] font-semibold text-[#171714] mb-1.5">
                  Organisation / School{' '}
                  <span className="text-[#6E6B62] font-normal">(optional)</span>
                </label>
                <input
                  type="text"
                  name="organisation"
                  value={formData.organisation}
                  onChange={handleChange}
                  placeholder="Your school, university, or organisation"
                  className="w-full px-3.5 py-2.5 rounded-[4px] border border-[#C6BEB0] bg-[#FAF7F0]/50 text-[#171714] placeholder-[#8C8980] text-[0.9rem] transition-colors outline-none focus:ring-2 focus:ring-[#00665F]/20 focus:border-[#00665F] focus:bg-white"
                />
              </div>

              {/* Subject */}
              <div>
                <label className="block text-[0.84rem] font-semibold text-[#171714] mb-1.5">
                  Subject <span className="text-[#A33A20]">*</span>
                </label>
                <select
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  className={`w-full px-3.5 py-2.5 rounded-[4px] border text-[0.9rem] transition-colors outline-none focus:ring-2 focus:ring-[#00665F]/20 appearance-none bg-no-repeat ${
                    formData.subject ? 'text-[#171714]' : 'text-[#8C8980]'
                  } ${
                    errors.subject
                      ? 'border-[#A33A20] bg-[#F9EAE5]/40'
                      : 'border-[#C6BEB0] bg-[#FAF7F0]/50 focus:border-[#00665F] focus:bg-white'
                  }`}
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%236E6B62' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
                    backgroundPosition: 'right 12px center',
                    paddingRight: '40px',
                  }}
                >
                  <option value="" disabled>
                    Select a subject
                  </option>
                  <option value="Agentic AI Course Enquiry">Agentic AI Course Enquiry</option>
                  <option value="Student Enrolment">Student Enrolment</option>
                  <option value="School / Institution Partnership">School / Institution Partnership</option>
                  <option value="Research Collaboration">Research Collaboration</option>
                  <option value="Media / Press Enquiry">Media / Press Enquiry</option>
                  <option value="Technical Support">Technical Support</option>
                  <option value="General Enquiry">General Enquiry</option>
                </select>
                {errors.subject && <p className="text-[#A33A20] text-xs mt-1">{errors.subject}</p>}
              </div>

              {/* Message */}
              <div>
                <label className="block text-[0.84rem] font-semibold text-[#171714] mb-1.5">
                  Message <span className="text-[#A33A20]">*</span>
                </label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  rows={6}
                  placeholder="Tell us how we can help..."
                  className={`w-full px-3.5 py-2.5 rounded-[4px] border text-[#171714] placeholder-[#8C8980] text-[0.9rem] transition-colors outline-none focus:ring-2 focus:ring-[#00665F]/20 resize-none ${
                    errors.message
                      ? 'border-[#A33A20] bg-[#F9EAE5]/40'
                      : 'border-[#C6BEB0] bg-[#FAF7F0]/50 focus:border-[#00665F] focus:bg-white'
                  }`}
                />
                <div className="flex justify-between items-center mt-1">
                  {errors.message ? (
                    <p className="text-[#A33A20] text-xs">{errors.message}</p>
                  ) : (
                    <span />
                  )}
                  <p className="font-mono text-[0.72rem] text-[#6E6B62] ml-auto">
                    {formData.message.length} characters
                  </p>
                </div>
              </div>

              {/* Submit Error */}
              {submitError && (
                <div className="bg-[#F9EAE5] border border-[#A33A20]/30 rounded-[4px] p-4">
                  <p className="text-[#A33A20] text-sm m-0">{submitError}</p>
                </div>
              )}

              {/* Submit Button */}
              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="w-full bg-[#00665F] hover:bg-[#004E48] text-white font-semibold py-3.5 px-6 rounded-[4px] transition-colors text-[0.92rem] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Sending your message...</span>
                  </>
                ) : (
                  <>
                    <span>Send message</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </>
                )}
              </button>

              <p className="font-mono text-[0.72rem] text-[#6E6B62] text-center m-0">
                We typically respond within 1 to 2 business days.
              </p>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
