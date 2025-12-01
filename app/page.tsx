import { ArrowUpRight, Sparkles, UploadCloud } from "lucide-react";
import Link from "next/link";

const steps = [
  {
    title: "Upload or paste a URL",
    description:
      "PDFs, photos, or live menu links are ingested with layout-aware parsing.",
    icon: UploadCloud,
  },
  {
    title: "Gemini extracts the story",
    description:
      "We separate every dish with enforced name, price, and description metadata.",
    icon: Sparkles,
  },
  {
    title: "Publish a shoppable menu",
    description:
      "Generate SDXL photography, share a `/r/[slug]` link, and track engagement.",
    icon: ArrowUpRight,
  },
] as const;

const metrics = [
  { label: "Menus transformed", value: "120+" },
  { label: "Average build time", value: "< 3 min" },
  { label: "Gemini accuracy", value: "96%" },
];

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-16 px-6 pb-24 pt-20 sm:px-10 lg:px-16">
      <section className="flex flex-col gap-10 text-center sm:text-left">
        <span className="inline-flex items-center gap-2 self-center rounded-full bg-surface-container-low px-5 py-2 text-sm font-medium text-primary sm:self-start">
          <Sparkles className="h-4 w-4" />
          Material 3 + Airbnb-inspired motion
        </span>
        <div className="space-y-6">
          <h1 className="font-display text-4xl leading-tight text-foreground sm:text-5xl lg:text-6xl">
            Chef&apos;s Table turns static menus into cinematic, AI-native
            experiences.
          </h1>
          <p className="text-lg text-foreground/70 sm:text-xl">
            Upload a PDF, let Gemini parse every dish, fine-tune imagery with
            Replicate, and publish an immersive menu with sticky filters, rich
            storytelling, and bottom-sheet details inspired by Airbnb listings.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-8 py-3 font-medium text-primary-foreground shadow-elevation-2 transition hover:shadow-elevation-3"
          >
            Launch workspace
            <ArrowUpRight className="h-4 w-4" />
          </Link>
          <Link
            href="/r/demo"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-outline px-8 py-3 font-medium text-foreground transition hover:bg-surface-container-low"
          >
            View demo menu
          </Link>
        </div>
        <div className="grid gap-6 text-left sm:grid-cols-3">
          {metrics.map((metric) => (
            <div
              key={metric.label}
              className="rounded-3xl bg-surface-container-high px-6 py-5 shadow-elevation-1"
            >
              <p className="text-3xl font-semibold text-foreground">
                {metric.value}
              </p>
              <p className="text-sm text-foreground/70">{metric.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-[36px] bg-surface-container p-10 shadow-elevation-2">
        <div className="flex flex-col gap-4">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-foreground/60">
            Guided flow
          </p>
          <h2 className="font-display text-3xl text-foreground">
            Three steps from PDF to polished public link.
          </h2>
          <p className="max-w-3xl text-base text-foreground/70">
            Gemini 1.5 Flash enforces name/price/description for every dish,
            while Material tokens keep the editor and public menu perfectly
            aligned with Google&apos;s design language.
          </p>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {steps.map((step) => (
            <article
              key={step.title}
              className="flex h-full flex-col gap-3 rounded-2xl bg-surface-container-high p-6 shadow-elevation-1 transition hover:-translate-y-1 hover:shadow-elevation-3"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <step.icon className="h-5 w-5" />
              </span>
              <h3 className="text-lg font-semibold">{step.title}</h3>
              <p className="text-sm text-foreground/70">{step.description}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
