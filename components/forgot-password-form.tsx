"use client";

import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { useState } from "react";
import a from "@/components/site/auth.module.css";
import s from "@/components/site/editorial.module.css";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    setIsLoading(true);
    setError(null);

    try {
      // The url which will be included in the email. This URL needs to be configured in your redirect URLs in the Supabase dashboard at https://supabase.com/dashboard/project/_/auth/url-configuration
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/auth/update-password`,
      });
      if (error) throw error;
      setSuccess(true);
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <p role="status" className={a.notice}>
        If an account exists for this email, the link arrives within a few minutes. Check the spam folder too, and open
        the most recent email: each new link replaces the previous one.
      </p>
    );
  }

  return (
    <form onSubmit={handleForgotPassword} className={a.form}>
      <div className={a.field}>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          name="username"
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          inputMode="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      {error && <p role="alert" className={a.error}>{error}</p>}
      <button type="submit" className={`${s.btn} ${a.submit}`} disabled={isLoading}>
        {isLoading ? "Sending..." : "Send me the link"}
      </button>
      <p className={a.after}>
        <Link href="/auth/login" className={s.link}>
          Back to sign in
        </Link>
      </p>
    </form>
  );
}
