"use client";

import { useState } from "react";
import a from "@/components/site/auth.module.css";
import s from "@/components/site/editorial.module.css";
import { createClient } from "@/lib/supabase/client";

/**
 * Whose account this is, and the way out of it. On a school computer it may
 * still be the teacher's or a classmate's, and joining would register them.
 * Signs out on this device only, and comes back here after the new sign-in.
 */
export function SignedInAs({ email, returnTo }: { email: string; returnTo: string }) {
  const [state, setState] = useState<"idle" | "leaving" | "failed">("idle");

  const leave = async () => {
    setState("leaving");
    // signOut reports a failure in its result, and then keeps the session.
    const { error } = await createClient()
      .auth.signOut({ scope: "local" })
      .catch((e: unknown) => ({ error: e }));
    if (error) setState("failed");
    else window.location.assign(`/auth/sign-up?returnTo=${encodeURIComponent(returnTo)}`);
  };

  return (
    <div className={a.signedInAs}>
      Signed in as <b>{email}</b>. Not you?{" "}
      <button type="button" className={`${s.link} ${a.textButton}`} onClick={leave} disabled={state === "leaving"}>
        Use another account
      </button>
      {state === "failed" && (
        <p role="alert" className={a.fieldError}>
          We could not sign you out. Reload the page and try again.
        </p>
      )}
    </div>
  );
}
