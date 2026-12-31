import { UpdatePasswordForm } from "@/components/update-password-form";
import { AuthShell } from "@/components/site/auth-shell";

export default function Page() {
  return (
    <AuthShell title="Choose a new password" lead="Set a password for your bioERGOtech account.">
      <UpdatePasswordForm />
    </AuthShell>
  );
}
