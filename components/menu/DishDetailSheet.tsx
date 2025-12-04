"use client";

import { useMemo } from "react";
import { Share2 } from "lucide-react";

import { BottomSheet } from "@/lib/ui/bottom-sheet";
import type { MenuItemEntity } from "@/types/menu";
import { ImageCarousel } from "@/components/menu/ImageCarousel";

type DishDetailSheetProps = {
  item: MenuItemEntity | null;
  open: boolean;
  onClose: () => void;
  onPhotoUpload?: (urls: string[]) => void;
};

export function DishDetailSheet({ item, open, onClose, onPhotoUpload }: DishDetailSheetProps) {
  const shareTarget = useMemo(
    () => `${typeof window !== "undefined" ? window.location.href : ""}#${item?.id}`,
    [item]
  );

  const handleShare = async () => {
    if (!item) return;
    const payload = {
      title: item.name,
      text: item.description,
      url: shareTarget,
    };
    if (navigator.share) {
      await navigator.share(payload);
    } else {
      await navigator.clipboard.writeText(payload.url);
      // eslint-disable-next-line no-alert
      alert("Link copied!");
    }
  };

  return (
    <BottomSheet open={open && !!item} onClose={onClose}>
      {item && (
        <div className="space-y-4">
          <ImageCarousel 
            images={item.images ?? []} 
            dishName={item.name}
            onPhotoUpload={onPhotoUpload}
          />
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-2xl font-semibold text-foreground">
                {item.name}
              </h3>
              <p className="text-sm text-foreground/60">{item.category}</p>
            </div>
            <p className="text-2xl font-semibold text-foreground">
              ${item.price.toFixed(2)}
            </p>
          </div>
          <p className="text-sm text-foreground/80">{item.description}</p>
          {item.ingredients?.length ? (
            <p className="text-xs uppercase tracking-[0.3em] text-foreground/40">
              {item.ingredients.join(" · ")}
            </p>
          ) : null}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground"
            >
              <Share2 className="h-4 w-4" />
              Share
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-outline/40 px-4 py-3 text-sm font-semibold text-foreground"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </BottomSheet>
  );
}

