"use client";

import { Trash2, AlertTriangle } from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createPortal } from "react-dom";

import { BottomSheet } from "@/lib/ui/bottom-sheet";
import { cn } from "@/lib/utils";

type MenuClearButtonProps = {
  restaurantId: string;
  onClear?: () => void;
};

export function MenuClearButton({ restaurantId, onClear }: MenuClearButtonProps) {
  const [openSheet, setOpenSheet] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleClear = async () => {
    setIsClearing(true);
    try {
      const response = await fetch(
        `/api/menu-items/clear?restaurantId=${restaurantId}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        throw new Error("Failed to clear menu");
      }

      setOpenSheet(false);
      setShowConfirmation(false);
      router.refresh();
      onClear?.();
    } catch (error) {
      console.error("Error clearing menu:", error);
      alert("Failed to clear menu. Please try again.");
    } finally {
      setIsClearing(false);
    }
  };

  const content = (
    <>
      <button
        onClick={() => setOpenSheet(true)}
        className="inline-flex items-center gap-2 rounded-full border border-destructive/20 bg-destructive/10 px-4 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/20"
      >
        <Trash2 className="h-4 w-4" />
        Clear Menu
      </button>

      {/* Friction 1: Bottom Sheet */}
      <BottomSheet open={openSheet} onClose={() => setOpenSheet(false)}>
        <div className="space-y-6">
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <Trash2 className="h-6 w-6" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-semibold text-foreground">
                Clear all menu items?
              </h3>
              <p className="text-sm text-foreground/60">
                This action will permanently delete all dishes and categories from
                your menu. This cannot be undone.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <button
              onClick={() => setShowConfirmation(true)}
              className="inline-flex w-full items-center justify-center rounded-full bg-destructive px-6 py-3 font-medium text-destructive-foreground shadow-elevation-1 transition hover:bg-destructive/90"
            >
              Yes, I want to clear everything
            </button>
            <button
              onClick={() => setOpenSheet(false)}
              className="inline-flex w-full items-center justify-center rounded-full border border-outline px-6 py-3 font-medium text-foreground transition hover:bg-surface-container-low"
            >
              Cancel
            </button>
          </div>
        </div>
      </BottomSheet>

      {/* Friction 2: Confirmation Modal */}
      {showConfirmation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm">
          <div className="w-full max-w-sm space-y-6 rounded-[28px] bg-surface-container-high p-6 shadow-elevation-3 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex flex-col items-center gap-4 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-semibold text-foreground">
                  Are you absolutely sure?
                </h3>
                <p className="text-sm text-foreground/60">
                  You are about to wipe your entire menu. Please confirm to proceed.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <button
                onClick={handleClear}
                disabled={isClearing}
                className={cn(
                  "inline-flex w-full items-center justify-center rounded-full bg-destructive px-6 py-3 font-medium text-destructive-foreground shadow-elevation-1 transition hover:bg-destructive/90",
                  isClearing && "opacity-70 cursor-not-allowed"
                )}
              >
                {isClearing ? "Clearing..." : "Confirm Delete"}
              </button>
              <button
                onClick={() => setShowConfirmation(false)}
                disabled={isClearing}
                className="inline-flex w-full items-center justify-center rounded-full border border-outline px-6 py-3 font-medium text-foreground transition hover:bg-surface-container-low"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );

  if (!mounted) return null;

  const footerActions = document.getElementById("footer-actions");
  if (!footerActions) return null;

  return createPortal(content, footerActions);
}

