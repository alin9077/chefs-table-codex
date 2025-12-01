"use client";

import Image from "next/image";
import { ImagePlus, Share2 } from "lucide-react";

import type { MenuItemEntity } from "@/types/menu";
import { cn } from "@/lib/utils";

type MenuListCardProps = {
  item: MenuItemEntity;
  onSelect?: () => void;
};

export function MenuListCard({ item, onSelect }: MenuListCardProps) {
  return (
    <article
      className="flex cursor-pointer flex-col rounded-[32px] border border-outline/30 bg-surface-container-high shadow-elevation-1"
      onClick={onSelect}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          onSelect?.();
        }
      }}
    >
      {item.images?.[0] ? (
        <Image
          src={item.images[0]}
          alt={item.name}
          width={600}
          height={400}
          className="h-48 w-full rounded-t-[32px] object-cover"
        />
      ) : (
        <div className="flex h-[48px] w-full items-center justify-between border-b border-dashed border-outline/30 bg-surface-container-low/50 px-5 text-xs text-foreground/60 rounded-t-[32px]">
          <div className="flex items-center gap-2">
            <ImagePlus className="h-4 w-4 opacity-50" />
            <span>Add a photo</span>
          </div>
          <div className="flex gap-3 opacity-60">
            <span className="hover:text-primary">Choose / Upload</span>
          </div>
        </div>
      )}
      <div className="flex flex-1 flex-col gap-3 px-5 py-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-foreground">
              {item.name}
            </h3>
            <p className="text-sm text-foreground/60 line-clamp-2">
              {item.description}
            </p>
          </div>
          <p className="text-lg font-semibold text-foreground">
            ${item.price.toFixed(2)}
          </p>
        </div>
        {item.ingredients?.length ? (
          <p className="text-xs text-foreground/40">
            {item.ingredients.join(" · ")}
          </p>
        ) : null}
        <div className="mt-auto flex items-center justify-between">
          <span
            className={cn(
              "rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em]",
              "bg-surface-container text-foreground/60"
            )}
          >
            {item.category}
          </span>
          <button
            type="button"
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary"
          >
            <Share2 className="h-4 w-4" />
            Share
          </button>
        </div>
      </div>
    </article>
  );
}

