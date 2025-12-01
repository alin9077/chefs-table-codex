"use client";

import { AlertTriangle } from "lucide-react";

import { cn } from "@/lib/utils";

type ExtractionErrorProps = {
  message: string;
  onRetry?: () => void;
};

export function ExtractionError({ message, onRetry }: ExtractionErrorProps) {
  return (
    <div className="flex items-center gap-3 rounded-3xl border border-destructive/30 bg-destructive/10 px-5 py-4 text-sm text-destructive">
      <AlertTriangle className="h-5 w-5" />
      <div className="flex-1">{message}</div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className={cn(
            "rounded-full border border-destructive/30 px-4 py-2 text-xs font-semibold text-destructive transition hover:border-destructive/60"
          )}
        >
          Retry
        </button>
      )}
    </div>
  );
}

