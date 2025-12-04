"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ImagePlus, Loader2, Share2 } from "lucide-react";

import type { MenuItemEntity } from "@/types/menu";
import { cn } from "@/lib/utils";

type MenuListCardProps = {
  item: MenuItemEntity;
  onSelect?: () => void;
  onPhotoUpload?: (urls: string[]) => void;
};

export function MenuListCard({ item, onSelect, onPhotoUpload }: MenuListCardProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleUploadClick = (event: React.MouseEvent) => {
    event.stopPropagation();
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files?.length) return;

    setIsUploading(true);
    try {
      const uploads = await Promise.all(
        Array.from(files).map(async (file) => {
          const formData = new FormData();
          formData.append("file", file);
          formData.append("folder", "ugc");
          const response = await fetch("/api/upload", {
            method: "POST",
            body: formData,
          });

          if (!response.ok) {
            throw new Error("Upload failed");
          }

          const data = await response.json();
          return data.publicUrl as string;
        })
      );

      if (uploads.length && onPhotoUpload) {
        onPhotoUpload(uploads);
      }
    } catch (error) {
      console.error("Upload error:", error);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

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
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        multiple
        className="hidden"
        onChange={handleFileChange}
      />
      {item.images?.[0] ? (
        <Image
          src={item.images[0]}
          alt={item.name}
          width={600}
          height={400}
          className="h-48 w-full rounded-t-[32px] object-cover"
        />
      ) : (
        <button
          type="button"
          onClick={handleUploadClick}
          disabled={isUploading}
          className="flex h-[48px] w-full items-center justify-between border-b border-dashed border-outline/30 bg-surface-container-low/50 px-5 text-xs text-foreground/60 rounded-t-[32px] hover:bg-surface-container-low/80 transition-colors"
        >
          <div className="flex items-center gap-2">
            {isUploading ? (
              <Loader2 className="h-4 w-4 opacity-50 animate-spin" />
            ) : (
              <ImagePlus className="h-4 w-4 opacity-50" />
            )}
            <span>{isUploading ? "Uploading..." : "Add a photo"}</span>
          </div>
          <div className="flex gap-3 opacity-60">
            <span className="hover:text-primary">Choose / Upload</span>
          </div>
        </button>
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

