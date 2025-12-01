"use client";

import Image from "next/image";
import { Trash2 } from "lucide-react";

import { cn } from "@/lib/utils";

type ImageGalleryProps = {
  images: string[];
  onRemove: (url: string) => void;
  onSelectCover: (url: string) => void;
};

export function ImageGallery({
  images,
  onRemove,
  onSelectCover,
}: ImageGalleryProps) {
  if (!images.length) {
    return (
      <p className="text-sm text-foreground/60">
        No imagery yet. Upload or generate visuals to enrich this dish.
      </p>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {images.map((url, index) => (
        <div
          key={url}
          className={cn(
            "group relative overflow-hidden rounded-3xl border",
            index === 0
              ? "border-primary/40 shadow-elevation-2"
              : "border-outline/40"
          )}
        >
          <Image
            src={url}
            alt="Dish"
            width={512}
            height={320}
            className="h-40 w-full object-cover"
          />
          <div className="absolute inset-0 flex items-start justify-between p-3">
            <button
              type="button"
              onClick={() => onSelectCover(url)}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-semibold",
                index === 0
                  ? "bg-primary text-primary-foreground"
                  : "bg-surface-container-high/80 text-foreground/70"
              )}
            >
              {index === 0 ? "Cover" : "Set cover"}
            </button>
            <button
              type="button"
              onClick={() => onRemove(url)}
              className="rounded-full bg-destructive/80 p-1 text-destructive-foreground opacity-0 transition group-hover:opacity-100"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

