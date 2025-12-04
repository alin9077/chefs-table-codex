"use client";

import { useState } from "react";
import Image from "next/image";
import { Loader2, Sparkles, RotateCcw } from "lucide-react";

import { cn } from "@/lib/utils";

type Category = "buildingType" | "facade" | "configuration" | "surroundings" | "style";

const OPTIONS: Record<Category, string[]> = {
  style: ["Ink Pen", "Watercolour", "Clay", "Paper", "Realistic Miniature"],
  buildingType: [
    "Cottage",
    "Modern",
    "Warehouse",
    "Bistro",
    "Cafe",
    "Brasserie",
    "Townhouse",
    "Cabin",
  ],
  facade: [
    "Brick",
    "Glass",
    "Wood",
    "Stone",
    "Concrete",
    "Painted",
    "Stucco",
    "Ivy-covered",
  ],
  configuration: [
    "Patio",
    "Rooftop",
    "Open Window",
    "Garden",
    "Street-side",
    "Courtyard",
    "Balcony",
    "Terrace",
  ],
  surroundings: [
    "City",
    "Beach",
    "Nature",
    "Forest",
    "Mountains",
    "Village",
    "Riverside",
    "Park",
  ],
};

type HeroImageGeneratorProps = {
  currentImage?: string;
  history?: string[];
  onSave: (imageUrl: string, newHistory: string[]) => void;
  onCancel: () => void;
  restaurantId?: string;
  location?: any;
};

export function HeroImageGenerator({
  currentImage,
  history = [],
  onSave,
  onCancel,
  restaurantId,
  location,
}: HeroImageGeneratorProps) {
  const [selections, setSelections] = useState<Record<Category, string>>({
    style: OPTIONS.style[1], // Default to Watercolour
    buildingType: OPTIONS.buildingType[1],
    facade: OPTIONS.facade[1],
    configuration: OPTIONS.configuration[0],
    surroundings: OPTIONS.surroundings[0],
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(
    currentImage ?? null
  );
  const [localHistory, setLocalHistory] = useState<string[]>(history);

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const response = await fetch("/api/generate-hero", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...selections,
          restaurantId,
          location,
        }),
      });

      if (!response.ok) throw new Error("Generation failed");

      const data = await response.json();
      const newUrl = data.urls[0];
      
      if (newUrl) {
        setGeneratedImage(newUrl);
        setLocalHistory((prev) => [newUrl, ...prev]);
      }
    } catch (error) {
      console.error(error);
      // Could add toast here
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = () => {
    if (generatedImage) {
      onSave(generatedImage, localHistory);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8 rounded-[40px] bg-surface-container-low p-8 shadow-elevation-3">
      <div className="space-y-2 text-center">
        <h2 className="font-display text-2xl text-foreground">
          Design your restaurant&apos;s exterior
        </h2>
        <p className="text-sm text-foreground/70">
          Select details to generate a playful, 3D-illustrated hero image.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        {/* Controls */}
        <div className="space-y-6">
          {(Object.keys(OPTIONS) as Category[]).map((category) => (
            <div key={category} className="space-y-3">
              <label className="text-xs font-medium uppercase tracking-wider text-foreground/60">
                {category.replace(/([A-Z])/g, " $1").trim()}
              </label>
              <div className="flex flex-wrap gap-2">
                {OPTIONS[category].map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() =>
                      setSelections((prev) => ({ ...prev, [category]: option }))
                    }
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-sm transition",
                      selections[category] === option
                        ? "border-primary bg-primary/10 text-primary font-medium"
                        : "border-outline/40 bg-surface text-foreground/70 hover:border-primary/30"
                    )}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          ))}

          <div className="pt-4">
            <button
              type="button"
              onClick={handleGenerate}
              className={cn(
                  "flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-elevation-2 transition hover:shadow-elevation-3",
                  isGenerating && "opacity-70 cursor-wait"
              )}
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Generate Visual
                </>
              )}
            </button>
          </div>
        </div>

        {/* Preview & History */}
        <div className="space-y-6">
          <div className="aspect-[4/3] overflow-hidden rounded-[24px] bg-surface-container-high ring-1 ring-outline/10">
            {generatedImage ? (
              <Image
                src={generatedImage}
                alt="Generated restaurant hero"
                width={600}
                height={450}
                className="h-full w-full object-cover transition-all hover:scale-105"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-foreground/40">
                No image generated yet
              </div>
            )}
          </div>

          {localHistory.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-medium text-foreground/60">History</p>
              <div className="grid grid-cols-4 gap-2">
                {localHistory.map((url, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setGeneratedImage(url)}
                    className={cn(
                      "relative aspect-square overflow-hidden rounded-lg ring-1 transition",
                      generatedImage === url
                        ? "ring-2 ring-primary"
                        : "ring-outline/10 hover:ring-primary/50"
                    )}
                  >
                    <Image
                      src={url}
                      alt={`History ${i + 1}`}
                      fill
                      className="object-cover"
                      sizes="80px"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-4 border-t border-outline/10 pt-6">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-full px-6 py-2 text-sm font-medium text-foreground/70 transition hover:text-foreground"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleSave}
          className={cn(
            "rounded-full bg-foreground px-6 py-2 text-sm font-semibold text-background shadow-sm transition hover:bg-foreground/90",
            !generatedImage && "opacity-50 cursor-not-allowed" // Visually disabled if no image
          )}
        >
          Save Changes
        </button>
      </div>
    </div>
  );
}
