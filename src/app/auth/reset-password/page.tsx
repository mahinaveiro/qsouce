import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";
import { FieldLabel, Input } from "@/components/ui/input";
import { updatePasswordAction } from "@/lib/actions/auth";

export default function ResetPasswordPage() {
  return (
    <main className="grid min-h-dvh place-items-center bg-bg px-4 py-6">
      <section className="w-full max-w-md rounded-card border border-line bg-panel p-4">
        <BrandLogo />
        <h1 className="mt-6 text-lg font-semibold">Reset password</h1>
        <p className="mt-1 text-sm text-muted">Enter a new password after opening your email reset link.</p>
        <form action={updatePasswordAction} className="mt-4 grid gap-3">
          <FieldLabel>
            New password
            <Input name="password" type="password" required minLength={8} autoComplete="new-password" />
          </FieldLabel>
          <Button type="submit" variant="primary">Update password</Button>
        </form>
        <Link href="/auth" className="mt-4 block text-sm text-muted hover:text-text">Back to login</Link>
      </section>
    </main>
  );
}

