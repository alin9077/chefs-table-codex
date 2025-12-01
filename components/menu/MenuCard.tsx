"use client";

import Image from "next/image";
import { GripVertical, Pencil, Star, ImagePlus } from "lucide-react";

import type { DragHandleRenderProps } from "@/components/menu/DraggableMenuList";
import type { MenuItemEntity } from "@/types/menu";
import { cn } from "@/lib/utils";

type MenuCardProps = {
  item: MenuItemEntity;
  isEditing: boolean;
  onEdit: (id: string) => void;
  onToggleFeatured: (id: string, next: boolean) => void;
  dragHandle?: DragHandleRenderProps;
  draggable?: boolean;
};

export function MenuCard({
  item,
  isEditing,
  onEdit,
  onToggleFeatured,
  dragHandle,
  draggable = true,
}: MenuCardProps) {
  return (
    <div
      className={cn(
        "rounded-[28px] border border-outline/40 bg-surface-container-high shadow-elevation-1 transition",
        isEditing && "border-primary/50 shadow-elevation-3"
      )}
    >
      {item.images && item.images.length > 0 && item.images[0] ? (
        <Image
          src={item.images[0]}
          alt={item.name}
          width={768}
          height={320}
          className="h-32 w-full rounded-t-[28px] object-cover"
        />
      ) : (
        <button
          type="button"
          onClick={() => onEdit(item.id)}
          className="flex h-[48px] w-full items-center justify-between border-b border-dashed border-outline/20 bg-surface-container-low/50 px-5 text-xs text-foreground/60 transition hover:bg-surface-container-low hover:text-foreground rounded-t-[28px]"
        >
          <div className="flex items-center gap-2">
            <ImagePlus className="h-4 w-4 opacity-50" />
            <span>Add a photo</span>
          </div>
          <div className="flex gap-3 opacity-60">
            <span className="hover:text-primary">Choose / Upload</span>
          </div>
        </button>
      )}
      <div className="px-5 py-4">
      <div className="flex items-start gap-3">
        <button
          type="button"
          className={cn(
            "mt-1 text-foreground/40",
            draggable ? "cursor-grab" : "cursor-default opacity-40",
            dragHandle?.isDragging && "cursor-grabbing opacity-60"
          )}
          aria-label="Drag to reorder"
          {...(dragHandle?.attributes ?? {})}
          {...(dragHandle?.listeners ?? {})}
        >
          <GripVertical className="h-5 w-5" />
        </button>
        <div className="flex-1 space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="font-semibold text-foreground">{item.name}</p>
              <p className="text-sm text-foreground/60 line-clamp-2">
                {item.description}
              </p>
            </div>
            <div className="text-right">
              <p className="text-lg font-semibold text-foreground">
                ${item.price.toFixed(2)}
              </p>
              <span className="text-xs uppercase tracking-[0.3em] text-foreground/60">
                {item.category}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onToggleFeatured(item.id, !item.isFeatured)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold transition",
                item.isFeatured
                  ? "border-primary/40 bg-primary/10 text-primary"
                  : "border-outline/40 text-foreground/60 hover:border-primary/30"
              )}
            >
              <Star
                className={cn(
                  "h-4 w-4",
                  item.isFeatured ? "fill-primary text-primary" : ""
                )}
              />
              Featured
            </button>
            <button
              type="button"
              onClick={() => onEdit(item.id)}
              className="inline-flex items-center gap-2 rounded-full border border-outline/40 px-3 py-1 text-xs font-semibold text-foreground/70 hover:border-primary/40"
            >
              <Pencil className="h-4 w-4" />
              {isEditing ? "Editing" : "Edit"}
            </button>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}

