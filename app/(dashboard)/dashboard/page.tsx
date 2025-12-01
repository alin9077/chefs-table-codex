import { OnboardingWizard } from "@/components/dashboard/OnboardingWizard";
import { getCurrentUser } from "@/lib/auth";

export default async function DashboardPage() {
  const user = await getCurrentUser();

  return (
    <div className="space-y-8 px-6 py-16">
      <header className="space-y-2">
        <p className="text-sm uppercase tracking-[0.4em] text-foreground/60">
          Dashboard
        </p>
        <h1 className="font-display text-4xl text-foreground">
          Hey {user?.user_metadata?.full_name ?? "Chef"},
          <br />
          let&apos;s get your menu live.
        </h1>
        <p className="max-w-2xl text-base text-foreground/70">
          Follow the onboarding steps to ingest your menu, polish AI-generated
          details, and publish an Airbnb-inspired experience.
        </p>
      </header>
      <OnboardingWizard />
    </div>
  );
}

