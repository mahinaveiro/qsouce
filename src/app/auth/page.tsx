import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";
import { FieldLabel, Input } from "@/components/ui/input";
import {
  forgotPasswordAction,
  signInAction,
  signUpAction,
} from "@/lib/actions/auth";
import { LEGAL_LINKS } from "@/lib/constants";

export default async function AuthPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string; next?: string }>;
}) {
  const params = await searchParams;

  return (
    <main className="min-h-dvh bg-bg px-4 py-6 text-text">
      <div className="mx-auto grid min-h-[calc(100dvh-48px)] max-w-5xl content-center gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        <section className="self-center">
          <BrandLogo />
          <h1 className="mt-6 max-w-md text-2xl font-semibold leading-8">
            Study communities for Bangladeshi students.
          </h1>
          <p className="mt-3 max-w-md text-sm leading-6 text-muted">
            Sign in to read feeds, follow subspaces, vote, save resources, and post
            questions. Logged-out users only see this entry page and public policy pages.
          </p>
          {params.error ? (
            <p className="mt-4 rounded-md border border-danger/60 bg-danger/10 p-3 text-sm text-danger">
              {params.error.replace(/-/g, " ")}
            </p>
          ) : null}
          {params.message ? (
            <p className="mt-4 rounded-md border border-success/60 bg-success/10 p-3 text-sm text-success">
              {params.message.replace(/-/g, " ")}
            </p>
          ) : null}
        </section>
        <section className="grid gap-3">
          <div className="rounded-card border border-line bg-panel p-4">
            <h2 className="text-sm font-semibold">Login</h2>
            <form action={signInAction} className="mt-3 grid gap-3">
              <input type="hidden" name="next" value={params.next ?? "/feed"} />
              <FieldLabel>
                Email
                <Input name="email" type="email" required autoComplete="email" />
              </FieldLabel>
              <FieldLabel>
                Password
                <Input name="password" type="password" required minLength={8} autoComplete="current-password" />
              </FieldLabel>
              <Button type="submit" variant="primary">Login</Button>
            </form>
          </div>
          <div className="rounded-card border border-line bg-panel p-4">
            <h2 className="text-sm font-semibold">Signup</h2>
            <form action={signUpAction} className="mt-3 grid gap-3">
              <FieldLabel>
                Email
                <Input name="email" type="email" required autoComplete="email" />
              </FieldLabel>
              <FieldLabel>
                Password
                <Input name="password" type="password" required minLength={8} autoComplete="new-password" />
              </FieldLabel>
              <Button type="submit" variant="secondary">Create account</Button>
            </form>
          </div>
          <details className="rounded-card border border-line bg-panel p-4">
            <summary className="cursor-pointer text-sm font-semibold">Forgot password</summary>
            <form action={forgotPasswordAction} className="mt-3 grid gap-3">
              <FieldLabel>
                Email
                <Input name="email" type="email" required />
              </FieldLabel>
              <Button type="submit" variant="secondary">Send reset link</Button>
            </form>
          </details>
          <footer className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
            {LEGAL_LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="hover:text-text">
                {link.label}
              </Link>
            ))}
          </footer>
        </section>
      </div>
    </main>
  );
}

