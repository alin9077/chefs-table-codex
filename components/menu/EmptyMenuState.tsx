"use client";

import { useRef, useState } from "react";
import { UploadCloud, Sparkles, FileText, ImageIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

import { cn } from "@/lib/utils";

type EmptyMenuStateProps = {
  restaurantId: string;
};

export function EmptyMenuState({ restaurantId }: EmptyMenuStateProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const handleFileSelect = async (file: File) => {
    if (!file) return;
    
    // Check file type
    const validTypes = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
    if (!validTypes.includes(file.type)) {
      alert("Please upload an image (JPG, PNG, WebP) or PDF file.");
      return;
    }

    setIsProcessing(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("restaurantId", restaurantId);

      const response = await fetch("/api/extract-menu", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = errorData.error || `HTTP ${response.status}: Failed to process menu`;
        console.error("API Error:", errorData);
        throw new Error(errorMessage);
      }

      const result = await response.json();
      console.log("Extraction successful:", result);
      router.refresh();
    } catch (error: any) {
      console.error("Error processing menu:", error);
      alert(`Failed to extract menu items: ${error.message || "Please try again."}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center rounded-[32px] border-2 border-dashed border-outline/30 bg-surface-container-low p-8 text-center animate-in fade-in duration-500">
      <AnimatePresence mode="wait">
        {isProcessing ? (
          <motion.div
            key="processing"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="flex flex-col items-center gap-6"
          >
            <div className="relative flex h-20 w-20 items-center justify-center">
              <div className="absolute inset-0 animate-ping rounded-full bg-primary/20" />
              <div className="relative flex h-full w-full items-center justify-center rounded-full bg-surface-container-high shadow-elevation-2">
                <Sparkles className="h-8 w-8 animate-pulse text-primary" />
              </div>
            </div>
            <div className="space-y-2">
              <h3 className="font-display text-2xl text-foreground">
                Chef is reading your menu...
              </h3>
              <p className="max-w-md text-base text-foreground/60">
                Gemini Vision is analyzing your file to extract dishes, prices, and
                descriptions. This may take a moment.
              </p>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="idle"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="flex max-w-lg flex-col items-center gap-6"
          >
            <div className="flex h-20 w-20 items-center justify-center rounded-[24px] bg-primary/10 text-primary">
              <UploadCloud className="h-10 w-10" />
            </div>
            
            <div className="space-y-2">
              <h3 className="font-display text-2xl text-foreground">
                Your menu is empty
              </h3>
              <p className="text-base text-foreground/60">
                Upload a photo or PDF of your existing menu, and our AI will
                instantly digitize it into an interactive experience.
              </p>
            </div>

            <div
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
              onClick={() => fileInputRef.current?.click()}
              className={cn(
                "group flex w-full cursor-pointer flex-col items-center justify-center gap-4 rounded-2xl border border-outline/50 bg-surface-container-high p-8 transition-all hover:bg-surface-container-highest",
                isDragging && "border-primary bg-primary/5 ring-4 ring-primary/20"
              )}
            >
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
              />
              <div className="flex gap-4 text-foreground/40 transition-colors group-hover:text-primary">
                <ImageIcon className="h-8 w-8" />
                <FileText className="h-8 w-8" />
              </div>
              <div className="space-y-1">
                <p className="font-medium text-foreground">
                  Click to upload or drag and drop
                </p>
                <p className="text-xs text-foreground/50">
                  Supports JPG, PNG, WebP, PDF (max 10MB)
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

