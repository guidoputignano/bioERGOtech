import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/forgot-password-form";
import { AuthShell } from "@/components/site/auth-shell";

export const metadata: Metadata = { title: "Choose your password" };

export default function Page() {
  return (
    // The same page for the first password and for a forgotten one: an account
    // created for you (a judge, a student) has none yet, and "reset" read as
    // the wrong page.
    <AuthShell title="Choose your password" lead="Enter your email and we will send you a link. It works the first time too.">
      <ForgotPasswordForm />
    </AuthShell>
  );
}
