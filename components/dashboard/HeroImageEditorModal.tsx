"use client";

import { X } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";

import { HeroImageGenerator } from "@/components/dashboard/HeroImageGenerator";

type HeroImageEditorModalProps = {
  isOpen: boolean;
  onClose: () => void;
  currentImage?: string;
  restaurantId: string;
  location?: any; // Location from database is jsonb, but usually an object or string
};

export function HeroImageEditorModal({
  isOpen,
  onClose,
  currentImage,
  restaurantId,
  location,
}: HeroImageEditorModalProps) {
  const router = useRouter();
  // We keep track of local history within the session of the modal
  const [history, setHistory] = useState<string[]>(currentImage ? [currentImage] : []);

  if (!isOpen) return null;

  const handleSave = async (imageUrl: string) => {
    try {
      const response = await fetch(`/api/restaurants/${restaurantId}/hero`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ heroImageUrl: imageUrl }),
      });

      if (!response.ok) throw new Error("Failed to update hero image");

      // Refresh the page to show the new image
      router.refresh();
      onClose();
    } catch (error) {
      console.error(error);
      alert("Failed to save image. Please try again.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-4xl rounded-[40px] bg-surface-container-low shadow-elevation-3">
        <button
          onClick={onClose}
          className="absolute right-6 top-6 z-10 rounded-full bg-surface-container-high p-2 text-foreground/70 transition hover:bg-surface-container hover:text-foreground"
        >
          <X className="h-5 w-5" />
        </button>
        
        {/* We wrap the generator to fit in the modal */}
        <div className="max-h-[90vh] overflow-y-auto rounded-[40px]">
            {/* 
              Reuse the existing generator. 
              Note: The generator has its own internal "Save" button which calls onSave.
              It also handles the "Cancel" button which calls onCancel.
            */}
            <HeroImageGenerator
              currentImage={currentImage}
              history={history}
              onSave={(url, newHistory) => {
                setHistory(newHistory);
                handleSave(url);
              }}
              onCancel={onClose}
              restaurantId={restaurantId}
              location={location}
            />
        </div>
      </div>
    </div>
  );
}

