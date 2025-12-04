"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight, Camera, Loader2 } from "lucide-react";
import { useState, useRef } from "react";

type ImageCarouselProps = {
  images: string[];
  dishName?: string;
  onPhotoUpload?: (urls: string[]) => void;
};

export function ImageCarousel({ images, dishName, onPhotoUpload }: ImageCarouselProps) {
  const [index, setIndex] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleUploadClick = () => {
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

  if (!images.length) {
    return (
      <div className="relative h-64 rounded-[24px] bg-surface-container overflow-hidden">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          multiple
          className="hidden"
          onChange={handleFileChange}
        />
        {/* Subtle pattern background */}
        <div className="absolute inset-0 opacity-[0.03]">
          <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
              <circle cx="5" cy="5" r="1" fill="currentColor" />
            </pattern>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>
        
        <button
          type="button"
          onClick={handleUploadClick}
          disabled={isUploading}
          className="relative flex flex-col items-center justify-center h-full w-full gap-4 p-6 group cursor-pointer"
        >
          {/* Animated camera icon */}
          <div className="relative">
            <div className="absolute -inset-4 rounded-full bg-primary/5 group-hover:bg-primary/10 transition-colors" />
            {isUploading ? (
              <Loader2 className="relative h-10 w-10 text-foreground/30 animate-spin" />
            ) : (
              <Camera className="relative h-10 w-10 text-foreground/30 group-hover:text-foreground/50 transition-colors group-hover:scale-110 transform duration-200" />
            )}
          </div>
          
          {/* Fun placeholder text */}
          <div className="text-center space-y-1.5">
            <p className="text-sm font-medium text-foreground/50">
              {isUploading ? "Uploading your masterpiece..." : "This dish is camera shy"}
            </p>
            <p className="text-xs text-foreground/40 max-w-[200px]">
              {isUploading 
                ? "Almost there..." 
                : dishName 
                  ? `Be the first to snap ${dishName}!`
                  : "Snap a pic & be the hero this menu deserves"
              }
            </p>
          </div>
          
          {/* Upload hint */}
          {!isUploading && (
            <span className="text-xs font-medium text-primary/70 group-hover:text-primary transition-colors">
              Tap to add photo
            </span>
          )}
        </button>
      </div>
    );
  }

  const next = () => setIndex((prev) => (prev + 1) % images.length);
  const prev = () =>
    setIndex((prev) => (prev - 1 + images.length) % images.length);

  return (
    <div className="relative overflow-hidden rounded-[24px]">
      <Image
        src={images[index]}
        alt="Dish imagery"
        width={800}
        height={600}
        className="h-64 w-full object-cover"
      />
      {images.length > 1 && (
        <>
          <CarouselButton onClick={prev} position="left" />
          <CarouselButton onClick={next} position="right" />
        </>
      )}
    </div>
  );
}

const CarouselButton = ({
  onClick,
  position,
}: {
  onClick: () => void;
  position: "left" | "right";
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`absolute top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white ${position === "left" ? "left-3" : "right-3"}`}
  >
    {position === "left" ? (
      <ChevronLeft className="h-4 w-4" />
    ) : (
      <ChevronRight className="h-4 w-4" />
    )}
  </button>
);

