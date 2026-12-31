"use client";

import { createClient } from "@/lib/supabase/client";
import { safeReturnTo } from "@/lib/auth/return-to";
import { GoogleSignIn } from "@/components/google-sign-in";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect, useRef, Suspense } from "react";
import { AvvisoStudentiLicei } from "@/app/courses/AvvisoStudentiLicei";
import a from "@/components/site/auth.module.css";
import s from "@/components/site/editorial.module.css";

function generateStrongPassword(): string {
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lower = "abcdefghjkmnpqrstuvwxyz";
  const numbers = "23456789";
  const symbols = "!@#$%^&*-_=+?";
  const all = upper + lower + numbers + symbols;
  const required = [
    upper[Math.floor(Math.random() * upper.length)],
    upper[Math.floor(Math.random() * upper.length)],
    lower[Math.floor(Math.random() * lower.length)],
    lower[Math.floor(Math.random() * lower.length)],
    numbers[Math.floor(Math.random() * numbers.length)],
    numbers[Math.floor(Math.random() * numbers.length)],
    symbols[Math.floor(Math.random() * symbols.length)],
  ];
  const remaining = Array.from({ length: 7 }, () => all[Math.floor(Math.random() * all.length)]);
  return [...required, ...remaining].sort(() => Math.random() - 0.5).join("");
}

function SignUpFormInner() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [emailStatus, setEmailStatus] = useState<"idle" | "checking" | "taken" | "available">("idle");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [isStudent, setIsStudent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [generatedPassword, setGeneratedPassword] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnTo = searchParams.get("returnTo");
  const emailCheckTimer = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (emailCheckTimer.current) clearTimeout(emailCheckTimer.current);
    if (!email || !email.includes("@")) { setEmailStatus("idle"); return; }
    setEmailStatus("checking");
    emailCheckTimer.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/check-email?email=${encodeURIComponent(email)}`);
        const data = await res.json();
        setEmailStatus(data.exists ? "taken" : "available");
      } catch { setEmailStatus("idle"); }
    }, 600);
    return () => { if (emailCheckTimer.current) clearTimeout(emailCheckTimer.current); };
  }, [email]);

  const handleGeneratePassword = () => {
    const pwd = generateStrongPassword();
    setPassword(pwd); setRepeatPassword(pwd); setGeneratedPassword(pwd); setShowPassword(true); setCopied(false);
  };

  const handleCopy = async () => {
    if (!generatedPassword) return;
    await navigator.clipboard.writeText(generatedPassword);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (emailStatus === "taken") { setError("This email is already registered. Please sign in instead."); return; }
    const supabase = createClient();
    setIsLoading(true); setError(null);
    if (password !== repeatPassword) { setError("Passwords do not match"); setIsLoading(false); return; }
    if (password.length < 8) { setError("Password must be at least 8 characters"); setIsLoading(false); return; }
    try {
      const { data, error } = await supabase.auth.signUp({
        email, password,
        options: { emailRedirectTo: `${window.location.origin}/member-portal`, data: { full_name: fullName.trim() } },
      });
      if (error) throw error;
      if (data.user) {
        const profileUpdate: Record<string, string> = {
          updated_at: new Date().toISOString(),
        };
        if (fullName.trim()) profileUpdate.full_name = fullName.trim();
        if (isStudent) profileUpdate.partnership_level = "student";
        await supabase.from("profiles").update(profileUpdate).eq("id", data.user.id);
      }
      // With a session there is no email to confirm: straight in.
      if (data.session) router.push(safeReturnTo(returnTo));
      else router.push(returnTo ? `/auth/sign-up-success?returnTo=${encodeURIComponent(returnTo)}` : "/auth/sign-up-success");
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An error occurred");
    } finally { setIsLoading(false); }
  };

  const getStrength = (pwd: string) => {
    if (!pwd) return { label: "", color: "transparent", width: "0%" };
    let score = 0;
    if (pwd.length >= 8) score++;
    if (pwd.length >= 12) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;
    if (score <= 2) return { label: "Weak", color: "#B4234B", width: "33%" };
    if (score <= 3) return { label: "Fair", color: "#F0A500", width: "66%" };
    return { label: "Strong", color: "#2EC4B6", width: "100%" };
  };

  const strength = getStrength(password);

  const signIn = returnTo ? `/auth/login?returnTo=${encodeURIComponent(returnTo)}` : "/auth/login";

  return (
    <>
      {/* Arriva dai pulsanti "Register for free" del sito o da una lezione
          del corso: prima di creare un account da qui, lo studente del
          percorso licei deve iscriversi con il codice della scuola. */}
      {(!returnTo || returnTo.startsWith("/courses/agentic-ai")) && (
        <div style={{ marginBottom: 20 }}>
          <AvvisoStudentiLicei />
        </div>
      )}
      <GoogleSignIn returnTo={returnTo} />
      <form onSubmit={handleSignUp} className={a.form}>
        <div className={a.field}>
          <label htmlFor="full-name">Full name</label>
          <input id="full-name" type="text" autoComplete="name" required value={fullName} onChange={(e) => setFullName(e.target.value)} />
        </div>

        <div className={a.field}>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={emailStatus === "taken"}
            aria-describedby="email-status"
          />
          <div id="email-status" aria-live="polite">
            {emailStatus === "checking" && <p className={a.note}>Checking…</p>}
            {emailStatus === "taken" && (
              <p className={a.fieldError}>
                This email is already registered.{" "}
                <Link href={signIn} className={s.link}>
                  Sign in instead
                </Link>
              </p>
            )}
            {emailStatus === "available" && <p className={a.note}>✓ Email is available</p>}
          </div>
        </div>

        <div className={a.field}>
          <div className={a.labelRow}>
            <label htmlFor="password">Password</label>
            <button type="button" onClick={handleGeneratePassword} className={`${s.link} ${a.textButton}`}>
              Suggest a strong password
            </button>
          </div>
          <div className={a.reveal}>
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              minLength={8}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setGeneratedPassword(null);
              }}
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)} aria-pressed={showPassword} aria-label="Show password">
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          {password && (
            <>
              <div className={a.strength} aria-hidden="true">
                <span style={{ width: strength.width, background: strength.color }} />
              </div>
              <p className={a.note}>Strength: {strength.label}</p>
            </>
          )}
          {generatedPassword && (
            <div className={a.generated}>
              <div>
                Save this password somewhere safe
                <code>{generatedPassword}</code>
              </div>
              <button type="button" onClick={handleCopy}>
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>
          )}
        </div>

        <div className={a.field}>
          <label htmlFor="repeat-password">Repeat password</label>
          <input
            id="repeat-password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            required
            value={repeatPassword}
            onChange={(e) => setRepeatPassword(e.target.value)}
          />
          {repeatPassword && (
            <p className={password === repeatPassword ? a.note : a.fieldError}>
              {password === repeatPassword ? "✓ Passwords match" : "Passwords do not match"}
            </p>
          )}
        </div>

        <label className={a.check}>
          <input type="checkbox" checked={isStudent} onChange={(e) => setIsStudent(e.target.checked)} />
          <span>I am a student joining the Agentic AI High School Innovation Program</span>
        </label>

        {error && (
          <p role="alert" className={a.error}>
            {error}
          </p>
        )}

        <button type="submit" className={`${s.btn} ${a.submit}`} disabled={isLoading || emailStatus === "taken"}>
          {isLoading ? "Creating account..." : "Create account"}
        </button>
        <p className={a.after}>
          Already have an account?{" "}
          <Link href={signIn} className={s.link}>
            Sign in
          </Link>
        </p>
      </form>
    </>
  );
}

export function SignUpForm() {
  return (
    <Suspense>
      <SignUpFormInner />
    </Suspense>
  );
}
