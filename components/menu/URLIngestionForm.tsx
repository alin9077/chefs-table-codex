"use client";

import { useMemo, useState } from "react";
import { Globe2, Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";

type URLIngestionFormProps = {
  value: string;
  onChange: (value: string) => void;
  onValidated?: (url: string) => Promise<void> | void;
};

export function URLIngestionForm({
  value,
  onChange,
  onValidated,
}: URLIngestionFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isValidUrl = useMemo(() => {
    if (!value) return false;
    try {
      const parsed = new URL(value);
      return ["http:", "https:"].includes(parsed.protocol);
    } catch {
      return false;
    }
  }, [value]);

  const handleSubmit = async () => {
    if (!isValidUrl || !onValidated) return;
    setIsSubmitting(true);
    setError(null);
    try {
      await onValidated(value);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to validate the URL."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 rounded-3xl border border-outline/60 bg-surface-container-high px-4 py-4 sm:flex-row sm:items-center">
        <div className="flex flex-1 items-center gap-3">
          <Globe2 className="h-5 w-5 text-primary" />
          <input
            type="url"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder="https://restaurant.com/menu"
            className="flex-1 bg-transparent text-sm text-foreground outline-none"
          />
        </div>
        <button
          type="button"
          disabled={!isValidUrl || isSubmitting}
          onClick={handleSubmit}
          className={cn(
            "rounded-full px-5 py-2 text-sm font-semibold text-primary-foreground shadow-elevation-1 transition",
            isValidUrl
              ? "bg-primary hover:shadow-elevation-3"
              : "bg-outline/40 text-foreground/60"
          )}
        >
          {isSubmitting ? (
            <span className="flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              Validating
            </span>
          ) : (
            "Validate link"
          )}
        </button>
      </div>
      {!isValidUrl && value && (
        <p className="text-xs text-destructive">
          Enter a valid HTTP or HTTPS link.
        </p>
      )}
      {error && (
        <p className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-2 text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

