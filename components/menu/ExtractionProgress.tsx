"use client";

import { Loader2, Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";

type ExtractionProgressProps = {
  status: "idle" | "running" | "success";
  message?: string | null;
  itemsCount?: number;
};

export function ExtractionProgress({
  status,
  message,
  itemsCount,
}: ExtractionProgressProps) {
  const progress =
    status === "success" ? 100 : status === "running" ? 65 : 0;

  return (
    <div className="space-y-3 rounded-3xl border border-outline/40 bg-surface-container-high px-5 py-4">
      <div className="flex items-center gap-3">
        {status === "running" ? (
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
        ) : (
          <Sparkles className="h-5 w-5 text-primary" />
        )}
        <div>
          <p className="text-sm font-semibold text-foreground">
            {status === "success"
              ? "Extraction complete"
              : "Gemini is reading your menu"}
          </p>
          <p className="text-xs text-foreground/60">
            {message ??
              (status === "success"
                ? `Parsed ${itemsCount ?? 0} dishes with pricing`
                : "Detecting layout sections and ingredient notes")}
          </p>
        </div>
      </div>
      <div className="h-2 rounded-full bg-surface-container">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-300",
            status === "success" ? "bg-primary" : "bg-primary/60"
          )}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

