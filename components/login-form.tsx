"use client";
import { createClient } from "@/lib/supabase/client";
import { safeReturnTo } from "@/lib/auth/return-to";
import { GOOGLE_ERROR_PARAM, messageForGoogleError } from "@/lib/auth/google";
import { GoogleSignIn } from "@/components/google-sign-in";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect, Suspense } from "react";
import a from "@/components/site/auth.module.css";
import s from "@/components/site/editorial.module.css";

/**
 * What the sign-in error means, in words people can act on. Supabase answers
 * "Invalid login credentials" both for a wrong password and for an email
 * that has no account, and students often type an address that is almost
 * theirs (a missing number or dot). Teachers forwarded these messages to us
 * without knowing what to check.
 */
function messaggioAccesso(error: unknown): string {
  const message = error instanceof Error ? error.message : "";
  const code = (error as { code?: string } | null)?.code ?? "";
  if (code === "invalid_credentials" || /invalid login credentials/i.test(message)) {
    return "Email or password is not correct. Use exactly the email you registered with (check numbers and dots). If your phone or browser filled in the password by itself, it may be an old one: type it by hand, or choose a new one with \"First time, or forgot your password?\".";
  }
  if (code === "email_not_confirmed" || /email not confirmed/i.test(message)) {
    return "This email is not confirmed yet. Open the link we sent you, or choose a password with \"First time, or forgot your password?\".";
  }
  if (code === "over_request_rate_limit" || /rate limit|too many/i.test(message)) {
    return "Too many attempts. Wait a few minutes and try again.";
  }
  return message || "An error occurred";
}

function LoginFormInner() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnTo = searchParams.get("returnTo");
  const code = searchParams.get("code");
  const googleError = messageForGoogleError(searchParams.get(GOOGLE_ERROR_PARAM));

  // The link in the confirmation email comes back here with a code, which
  // Supabase exchanges for a session when it opens in the same browser: then
  // there is nothing left to type.
  useEffect(() => {
    if (!code) return;
    let active = true;
    createClient()
      .auth.getSession()
      .then(({ data }) => {
        if (active && data.session) router.replace(safeReturnTo(returnTo));
      });
    return () => {
      active = false;
    };
  }, [code, returnTo, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    setIsLoading(true);
    setError(null);
    try {
      // The email as typed, minus the spaces a phone keyboard adds when
      // you pick its suggestion. The password stays as typed.
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) throw error;
      router.push(safeReturnTo(returnTo));
    } catch (error: unknown) {
      setError(messaggioAccesso(error));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <GoogleSignIn
        returnTo={returnTo}
        callbackError={googleError}
        note="High school programme students: choose the Google account that uses the email you registered with."
      />
      <form onSubmit={handleLogin} className={a.form}>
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
        <div className={a.field}>
          <div className={a.labelRow}>
            <label htmlFor="password">Password</label>
            <Link href="/auth/forgot-password" className={`${s.link} ${a.small}`}>
              First time, or forgot your password?
            </Link>
          </div>
          <input
            id="password"
            type="password"
            name="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        {error && (
          <p role="alert" className={a.error}>
            {error}
          </p>
        )}
        <button type="submit" className={`${s.btn} ${a.submit}`} disabled={isLoading}>
          {isLoading ? "Signing in..." : "Sign in"}
        </button>
        <p className={a.after}>
          New here?{" "}
          <Link href={returnTo ? `/auth/sign-up?returnTo=${encodeURIComponent(returnTo)}` : "/auth/sign-up"} className={s.link}>
            Register for free
          </Link>
        </p>
      </form>
    </>
  );
}

export function LoginForm() {
  return (
    <Suspense>
      <LoginFormInner />
    </Suspense>
  );
}
