"use client";

import { useState } from "react";
import { Check, Link2 } from "lucide-react";

import { cn } from "@/lib/utils";

import type {
  PublishState,
  StepComponentProps,
} from "./types";

export function PublishStep({
  value,
  onChange,
  onNext,
  onBack,
  isValid,
  hasCompleted,
  state,
}: StepComponentProps<PublishState>) {
  const [showValidation, setShowValidation] = useState(false);
  const slugUrl = value.slug ? `chefs-table.app/r/${value.slug}` : null;

  const handleNext = () => {
    if (!isValid) {
      setShowValidation(true);
      return;
    }
    onNext();
  };

  return (
    <div className="space-y-8">
      <div className="rounded-3xl border border-outline/40 bg-surface-container-high px-6 py-5 text-sm text-foreground/70">
        <p>
          <strong className="text-foreground">Upload:</strong>{" "}
          {state.upload.method === "url"
            ? state.upload.url || "Pending"
            : state.upload.fileName || "Pending"}
        </p>
        <p>
          <strong className="text-foreground">Restaurant:</strong>{" "}
          {state.review.restaurantName || "Untitled"}
        </p>
        <p>
          <strong className="text-foreground">Specialties:</strong>{" "}
          {state.review.specialties.length
            ? state.review.specialties.join(" · ")
            : "Add at least one specialty for material chips."}
        </p>
      </div>

      <div className="space-y-3">
        <label className="text-sm font-medium text-foreground/80">
          Public slug
        </label>
        <div className="flex items-center gap-3 rounded-2xl border border-outline/60 bg-surface-container-high px-4 py-3">
          <span className="text-sm text-foreground/50">/r/</span>
          <input
            type="text"
            value={value.slug}
            onChange={(event) =>
              onChange({ slug: sanitizeSlug(event.target.value) })
            }
            placeholder="your-restaurant"
            className="flex-1 bg-transparent text-sm text-foreground outline-none"
          />
        </div>
        {showValidation && !/^[a-z0-9-]+$/.test(value.slug) && (
            <p className="text-xs text-destructive">
                Link must contain only lowercase letters, numbers, and hyphens.
            </p>
        )}
        {slugUrl && (
          <p className="inline-flex items-center gap-2 text-xs text-foreground/60">
            <Link2 className="h-3.5 w-3.5" />
            {slugUrl}
          </p>
        )}
      </div>

      <div className="space-y-3">
        <ToggleRow
          label="Make menu public"
          value={value.isPublic}
          onChange={(checked) => onChange({ isPublic: checked })}
          description="Private menus are only visible to collaborators."
        />
        <ToggleRow
          label="Auto-share with email list"
          value={value.autoShare}
          onChange={(checked) => onChange({ autoShare: checked })}
          description="Send a branded email when the new menu goes live."
        />
        <label className={cn(
            "flex items-center gap-3 text-sm transition-colors",
            showValidation && !value.termsAccepted ? "text-destructive font-medium" : "text-foreground/70"
        )}>
          <input
            type="checkbox"
            checked={value.termsAccepted}
            onChange={(event) =>
              onChange({ termsAccepted: event.target.checked })
            }
            className={cn(
                "h-4 w-4 rounded border accent-primary",
                showValidation && !value.termsAccepted ? "border-destructive" : "border-outline/60"
            )}
          />
          I confirm the menu content follows health & labeling guidelines.
        </label>
      </div>

      <div className="flex flex-col gap-3 rounded-3xl border border-outline/40 bg-surface-container-high px-5 py-4 text-sm text-foreground/70">
        <p className="flex items-center gap-2 text-foreground">
          <Check className="h-4 w-4 text-primary" />
          Gemini extraction queue: <strong>~45 seconds</strong>
        </p>
        <p className="flex items-center gap-2 text-foreground">
          <Check className="h-4 w-4 text-primary" />
          SDXL render batch: <strong>5 prompts per featured dish</strong>
        </p>
        <p className="text-xs text-foreground/60">
          You&apos;ll receive a push notification when everything is staged in
          the editor.
        </p>
      </div>

      <div className="flex flex-wrap justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="rounded-full border border-outline/60 px-6 py-3 text-sm font-semibold text-foreground hover:border-primary/50"
        >
          Back
        </button>
        <button
          type="button"
          onClick={handleNext}
          disabled={hasCompleted}
          className={cn(
            "rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-elevation-2 transition hover:shadow-elevation-3",
            hasCompleted && "cursor-not-allowed opacity-60"
          )}
        >
          {hasCompleted ? "Published" : "Finish setup"}
        </button>
      </div>
    </div>
  );
}

const ToggleRow = ({
  label,
  description,
  value,
  onChange,
}: {
  label: string;
  description: string;
  value: boolean;
  onChange: (checked: boolean) => void;
}) => (
  <div className="flex items-start justify-between gap-3 rounded-2xl bg-surface-container-high px-4 py-3">
    <div>
      <p className="text-sm font-semibold text-foreground">{label}</p>
      <p className="text-xs text-foreground/60">{description}</p>
    </div>
    <button
      type="button"
      onClick={() => onChange(!value)}
      className={cn(
        "relative h-6 w-11 rounded-full transition",
        value ? "bg-primary" : "bg-outline/60"
      )}
      aria-pressed={value}
    >
      <span
        className={cn(
          "absolute top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-white shadow transition",
          value ? "right-1" : "left-1"
        )}
      />
    </button>
  </div>
);

const sanitizeSlug = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

