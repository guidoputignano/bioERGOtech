"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import r from "@/app/ribbon.module.css";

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
    name: "",
    email: "",
    organisation: "",
    subject: "",
    message: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }
    if (!formData.subject.trim()) newErrors.subject = "Subject is required";
    if (!formData.message.trim()) {
      newErrors.message = "Message is required";
    } else if (formData.message.trim().length < 20) {
      newErrors.message = "Message must be at least 20 characters";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setSubmitError("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to send message");
      }

      router.push("/contact/thank-you");
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again or email us directly at info@bioergotech.org",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={r.surface}>
      <Navbar />

      <main>
        <section className={r.heroCompact}>
          <div className={r.wrap}>
            <div className={r.split}>
              <div>
                <h1 className={r.h1}>Contact us</h1>
                <p className={r.lead} style={{ marginTop: 22 }}>
                  Questions about the Agentic AI course, a research problem or a partnership with
                  Fondazione bioERGOtech ETS. We typically reply within 1 to 2 business days.
                </p>

                <div style={{ marginTop: 40, borderTop: "1px solid rgba(11,31,30,0.12)" }}>
                  <div style={{ padding: "16px 0", borderBottom: "1px solid rgba(11,31,30,0.12)" }}>
                    <span className={r.meta} style={{ display: "block" }}>
                      Email
                    </span>
                    <a
                      href="mailto:info@bioergotech.org"
                      style={{ fontSize: 17, fontWeight: 500, color: "#0b1f1e" }}
                    >
                      info@bioergotech.org
                    </a>
                  </div>
                  <div style={{ padding: "16px 0", borderBottom: "1px solid rgba(11,31,30,0.12)" }}>
                    <span className={r.meta} style={{ display: "block" }}>
                      Address
                    </span>
                    <span style={{ fontSize: 17, color: "#0b1f1e" }}>
                      Via Ciro Giovinazzi 70, 74123 Taranto, Italy
                    </span>
                  </div>
                </div>
              </div>

              <form onSubmit={handleSubmit} noValidate style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                <div className={r.cols2} style={{ gap: 18 }}>
                  <div className={r.field}>
                    <label htmlFor="contact-name" className={r.label}>
                      Full name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Your full name"
                      className={`${r.input} ${errors.name ? r.inputError : ""}`}
                    />
                    {errors.name && (
                      <span style={{ fontSize: 13, color: "#b9382c" }}>{errors.name}</span>
                    )}
                  </div>

                  <div className={r.field}>
                    <label htmlFor="contact-email" className={r.label}>
                      Email address *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="your@email.com"
                      className={`${r.input} ${errors.email ? r.inputError : ""}`}
                    />
                    {errors.email && (
                      <span style={{ fontSize: 13, color: "#b9382c" }}>{errors.email}</span>
                    )}
                  </div>
                </div>

                <div className={r.field}>
                  <label htmlFor="contact-org" className={r.label}>
                    Organisation or school (optional)
                  </label>
                  <input
                    id="contact-org"
                    type="text"
                    name="organisation"
                    value={formData.organisation}
                    onChange={handleChange}
                    placeholder="Your school, university or organisation"
                    className={r.input}
                  />
                </div>

                <div className={r.field}>
                  <label htmlFor="contact-subject" className={r.label}>
                    Subject *
                  </label>
                  <select
                    id="contact-subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    className={`${r.select} ${errors.subject ? r.inputError : ""}`}
                  >
                    <option value="" disabled>
                      Select a subject
                    </option>
                    <option value="Agentic AI Course Enquiry">Agentic AI Course Enquiry</option>
                    <option value="Student Enrolment">Student Enrolment</option>
                    <option value="School / Institution Partnership">
                      School / Institution Partnership
                    </option>
                    <option value="Research Collaboration">Research Collaboration</option>
                    <option value="Media / Press Enquiry">Media / Press Enquiry</option>
                    <option value="Technical Support">Technical Support</option>
                    <option value="General Enquiry">General Enquiry</option>
                  </select>
                  {errors.subject && (
                    <span style={{ fontSize: 13, color: "#b9382c" }}>{errors.subject}</span>
                  )}
                </div>

                <div className={r.field}>
                  <label htmlFor="contact-message" className={r.label}>
                    Message *
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    rows={6}
                    placeholder="Tell us how we can help..."
                    className={`${r.textarea} ${errors.message ? r.inputError : ""}`}
                  />
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    {errors.message ? (
                      <span style={{ fontSize: 13, color: "#b9382c" }}>{errors.message}</span>
                    ) : (
                      <span />
                    )}
                    <span className={r.hint}>{formData.message.length} characters</span>
                  </div>
                </div>

                {submitError && (
                  <div className={r.limitBox}>
                    <strong>Could not send message.</strong> {submitError}
                  </div>
                )}

                <div className={r.actions} style={{ marginTop: 4 }}>
                  <button type="submit" disabled={isSubmitting} className={r.cta}>
                    <span>{isSubmitting ? "Sending message..." : "Send message"}</span>
                    <span className={r.ctaArrow} aria-hidden="true">
                      <svg viewBox="0 0 20 20" fill="none">
                        <path d="M3 10h13M11 5l5 5-5 5" stroke="currentColor" strokeWidth="2" />
                      </svg>
                    </span>
                  </button>
                  <Link href="/" className={r.altLink}>
                    Back to home
                  </Link>
                </div>
              </form>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
