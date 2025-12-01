import Link from "next/link";

import { GoogleLoginButton } from "@/components/auth/GoogleLoginButton";

const perks = [
  "Gemini 1.5 Flash powered extraction",
  "Material 3 dashboard + editor",
  "SDXL-grade dish imagery on demand",
];

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-10 px-6 py-16 sm:flex-row sm:items-center md:py-24">
      <section className="flex-1 space-y-6 text-center sm:text-left">
        <p className="inline-flex items-center gap-2 rounded-full bg-surface-container-low px-4 py-2 text-xs font-semibold tracking-[0.2em] text-foreground/60">
          Chef&apos;s Table for restaurateurs
        </p>
        <div className="space-y-4">
          <h1 className="font-display text-4xl leading-tight text-foreground sm:text-5xl">
            Sign in with Google to transform any PDF into an immersive menu.
          </h1>
          <p className="text-base text-foreground/70 sm:text-lg">
            Your Supabase session stays synced via secure First-Party cookies.
            Manage AI extractions, imagery prompts, and public menu publishing
            from one Material-inspired workspace.
          </p>
        </div>
        <ul className="space-y-2 text-left text-sm text-foreground/70">
          {perks.map((perk) => (
            <li
              key={perk}
              className="flex items-center gap-3 rounded-2xl bg-surface-container-high px-4 py-3 text-foreground"
            >
              <span className="text-primary">✦</span>
              {perk}
            </li>
          ))}
        </ul>
        <p className="text-xs text-foreground/70">
          Need help?{" "}
          <Link
            href="mailto:hello@chefs-table.app"
            className="text-primary underline-offset-4 hover:underline"
          >
            Contact support
          </Link>
        </p>
      </section>

      <section className="flex w-full flex-1 flex-col gap-6 rounded-[32px] bg-surface-container p-8 shadow-elevation-3">
        <header className="space-y-2 text-center sm:text-left">
          <p className="text-sm uppercase tracking-[0.4em] text-foreground/60">
            Welcome back
          </p>
          <h2 className="font-display text-2xl text-foreground">
            Continue with Google
          </h2>
        </header>
        <GoogleLoginButton />
        <p className="text-center text-xs text-foreground/60 sm:text-left">
          By continuing you agree to our{" "}
          <Link
            href="/legal/terms"
            className="text-primary underline-offset-4 hover:underline"
          >
            Terms
          </Link>{" "}
          and{" "}
          <Link
            href="/legal/privacy"
            className="text-primary underline-offset-4 hover:underline"
          >
            Privacy Policy
          </Link>
          .
        </p>
      </section>
    </main>
  );
}


