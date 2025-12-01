"use client";

import { useEffect } from "react";

type ToastProps = {
  message: string;
  variant?: "info" | "error";
  onDismiss: () => void;
};

export function Toast({ message, variant = "info", onDismiss }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, 3000);
    return () => clearTimeout(timer);
  }, [onDismiss]);

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <div
        className={`rounded-full px-4 py-2 text-sm font-semibold ${
          variant === "error"
            ? "bg-destructive text-destructive-foreground"
            : "bg-primary text-primary-foreground"
        }`}
      >
        {message}
      </div>
    </div>
  );
}

