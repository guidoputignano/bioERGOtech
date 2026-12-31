"use client";

import { createClient } from "@/lib/supabase/client";
import { CONSENT_MISSING, CONSENT_TEXT, type ConsentShown, type ConsentVersions } from "@/lib/auth/consent";
import { afterSignUp, leadsToJoin, schoolCodeIn } from "@/lib/auth/join";
import { eventPath, trackEvent } from "@/lib/track-event";
import { refusoEmail } from "@/lib/eventi/email-refusi";
import { ConsentBox } from "@/components/consent-box";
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

/** `versions`: the documents in force, from the page. They are saved with the sentence of the box. */
function SignUpFormInner({ versions }: { versions: ConsentVersions }) {
  const [consent, setConsent] = useState(false);
  const [consentError, setConsentError] = useState<string | null>(null);
  const consentBox = useRef<HTMLInputElement | null>(null);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [emailStatus, setEmailStatus] = useState<"idle" | "checking" | "taken" | "available">("idle");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [emailLeft, setEmailLeft] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [generatedPassword, setGeneratedPassword] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnTo = searchParams.get("returnTo");
  // Everyone registers here. Only whoever arrived with a school code, or opened
  // the school step on purpose, finds that step right after.
  const next = afterSignUp(returnTo);
  const schoolCode = schoolCodeIn(returnTo);
  const toStep = leadsToJoin(next);
  const toCourse = next.startsWith("/member-portal") || next.startsWith("/courses/agentic-ai");
  // A slip in the domain ("gmail.cpm") goes unnoticed, and then the
  // confirmation email never arrives.
  const typo = refusoEmail(email);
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

  const shown: ConsentShown = { testo: CONSENT_TEXT, versioni: versions };
  const askConsent = () => {
    setConsentError(CONSENT_MISSING);
    consentBox.current?.focus();
  };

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
    if (!consent) return askConsent();
    if (emailStatus === "taken") { setError("This email is already registered. Please sign in instead."); return; }
    if (typo?.impossibile) { setEmailLeft(true); setError("Please check your email address: we could not write to it."); return; }
    const supabase = createClient();
    setIsLoading(true); setError(null);
    if (password !== repeatPassword) { setError("Passwords do not match"); setIsLoading(false); return; }
    if (password.length < 8) { setError("Password must be at least 8 characters"); setIsLoading(false); return; }
    try {
      const { data, error } = await supabase.auth.signUp({
        email, password,
        // `consenso` is copied to the profile by the database when it creates
        // the account, with its own time. An account created without it meets
        // the consent step at its first access.
        options: { emailRedirectTo: `${window.location.origin}/member-portal`, data: { full_name: fullName.trim(), ...(schoolCode && { school_code: schoolCode }), consenso: shown } },
      });
      if (error) throw error;
      // An address that already has an account gets the same answer, only with
      // no identities: nobody has registered then.
      if (data.user?.identities?.length !== 0) trackEvent("sign_up", { method: "email", return_to: eventPath(next) });
      if (data.user && fullName.trim()) {
        await supabase.from("profiles").update({ updated_at: new Date().toISOString(), full_name: fullName.trim() }).eq("id", data.user.id);
      }
      // With a session there is no email to confirm: straight in.
      if (data.session) router.push(next);
      else router.push(`/auth/sign-up-success?returnTo=${encodeURIComponent(next)}`);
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
      {/* For students of the schools in the programme who arrive without the
          link of their teacher: where the code goes. */}
      {!schoolCode && (toStep || toCourse) && (
        <div style={{ marginBottom: 20 }}>
          <AvvisoStudentiLicei registering={toStep ? "step" : "space"} />
        </div>
      )}
      {/* Above both ways to register, because both need it. */}
      <ConsentBox
        checked={consent}
        onChange={(checked) => {
          setConsent(checked);
          setConsentError(null);
        }}
        error={consentError}
        inputRef={consentBox}
      />
      <GoogleSignIn returnTo={next} consent={{ given: consent ? shown : null, onMissing: askConsent }} />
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
            onBlur={() => setEmailLeft(true)}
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
            {emailStatus === "available" && !typo && <p className={a.note}>✓ Email is available</p>}
            {emailLeft && typo && (
              <p className={a.note}>
                {typo.suggerimento ? (
                  <>
                    Did you mean{" "}
                    <button type="button" className={`${s.link} ${a.textButton}`} onClick={() => setEmail(typo.suggerimento!)}>
                      {typo.suggerimento}
                    </button>
                    ?
                  </>
                ) : (
                  "Please check the end of this address."
                )}
              </p>
            )}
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

export function SignUpForm({ versions }: { versions: ConsentVersions }) {
  return (
    <Suspense>
      <SignUpFormInner versions={versions} />
    </Suspense>
  );
}
