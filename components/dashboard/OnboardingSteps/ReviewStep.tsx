"use client";

import { useState } from "react";
import { Sparkles, Pencil } from "lucide-react";

import { cn } from "@/lib/utils";
import { RestaurantHero } from "@/components/public/RestaurantHero";
import { HeroImageGenerator } from "@/components/dashboard/HeroImageGenerator";

import type { ReviewState, StepComponentProps } from "./types";

export function ReviewStep({
  value,
  onChange,
  onNext,
  onBack,
  isValid,
}: StepComponentProps<ReviewState>) {
  const [chipDraft, setChipDraft] = useState("");
  const [isEditingVisuals, setIsEditingVisuals] = useState(false);

  const handleAddSpecialty = () => {
    const trimmed = chipDraft.trim();
    if (!trimmed) return;
    const unique = Array.from(new Set([...value.specialties, trimmed]));
    onChange({ specialties: unique });
    setChipDraft("");
  };

  const handleRemoveSpecialty = (specialty: string) => {
    onChange({
      specialties: value.specialties.filter((item) => item !== specialty),
    });
  };

  const [showValidation, setShowValidation] = useState(false);

  const handleNext = () => {
    if (!isValid) {
      setShowValidation(true);
      return;
    }
    onNext();
  };

  const mockRestaurant = {
    id: "preview",
    name: value.restaurantName || "Restaurant Name",
    slug: "preview",
    description: value.tagline || "Restaurant description",
    heroImageUrl: value.heroImageUrl || null,
    originStory: null,
    specialties: value.specialties.length > 0 ? value.specialties : ["Local", "Seasonal"],
    location: null,
    viewCount: 1208, // Mock count for preview
    logoUrl: null,
  };

  return (
    <div className="space-y-8">
      {/* Hero Preview / Generator Section */}
      <div className="transition-all duration-300 ease-in-out">
        {isEditingVisuals ? (
          <HeroImageGenerator
            currentImage={value.heroImageUrl}
            history={value.heroImageHistory}
            onSave={(url, history) => {
              onChange({ heroImageUrl: url, heroImageHistory: history });
              setIsEditingVisuals(false);
            }}
            onCancel={() => setIsEditingVisuals(false)}
          />
        ) : (
          <div className="relative group">
            <div className="absolute right-4 top-4 z-10">
              <button
                type="button"
                onClick={() => setIsEditingVisuals(true)}
                className="flex items-center gap-2 rounded-full bg-surface/80 px-4 py-2 text-sm font-semibold text-foreground shadow-elevation-2 backdrop-blur-sm transition hover:bg-surface"
              >
                {value.heroImageUrl ? (
                  <>
                    <Pencil className="h-4 w-4" />
                    Edit Visuals
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Generate Visuals
                  </>
                )}
              </button>
            </div>
            <div className="pointer-events-none opacity-100 transition group-hover:opacity-90">
              <RestaurantHero restaurant={mockRestaurant} />
            </div>
          </div>
        )}
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground/80">
            Restaurant name
          </label>
          <input
            type="text"
            value={value.restaurantName}
            onChange={(event) =>
              onChange({ restaurantName: event.target.value })
            }
            placeholder="Casa Riviera"
            className={cn(
              "w-full rounded-2xl border bg-surface-container-high px-4 py-3 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/30",
              showValidation && value.restaurantName.trim().length <= 2 
                ? "border-destructive/60 focus:border-destructive focus:ring-destructive/30" 
                : "border-outline/60"
            )}
          />
          {showValidation && value.restaurantName.trim().length <= 2 && (
            <p className="text-xs text-destructive">
              Name must be at least 3 characters.
            </p>
          )}
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground/80">
            Hero tagline
          </label>
          <input
            type="text"
            value={value.tagline}
            onChange={(event) => onChange({ tagline: event.target.value })}
            placeholder="Modern tasting menu inspired by coastal Mexico."
            className={cn(
              "w-full rounded-2xl border bg-surface-container-high px-4 py-3 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/30",
              showValidation && value.tagline.trim().length <= 10
                ? "border-destructive/60 focus:border-destructive focus:ring-destructive/30"
                : "border-outline/60"
            )}
          />
          {showValidation && value.tagline.trim().length <= 10 && (
             <p className="text-xs text-destructive">
              Tagline must be at least 11 characters.
            </p>
          )}
        </div>
      </div>

      <div className="space-y-3">
        <label className="text-sm font-medium text-foreground/80">
          Specialties
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={chipDraft}
            onChange={(event) => setChipDraft(event.target.value)}
            placeholder="e.g. Omakase, Wood-fired"
            className="flex-1 rounded-2xl border border-outline/60 bg-surface-container-high px-4 py-3 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                handleAddSpecialty();
              }
            }}
          />
          <button
            type="button"
            onClick={handleAddSpecialty}
            className="rounded-2xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
          >
            Add
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {value.specialties.length === 0 ? (
            <p className="text-sm text-foreground/60">
              Highlight techniques, regions, or signature dishes.
            </p>
          ) : (
            value.specialties.map((specialty) => (
              <button
                key={specialty}
                type="button"
                onClick={() => handleRemoveSpecialty(specialty)}
                className="inline-flex items-center gap-2 rounded-full bg-surface-container-high px-4 py-2 text-sm text-foreground transition hover:bg-destructive/10 hover:text-destructive"
              >
                {specialty}
                <span aria-hidden>×</span>
              </button>
            ))
          )}
        </div>
      </div>

      <div className="flex justify-between">
        <button
          type="button"
          onClick={onBack}
          className="rounded-full border border-outline/60 px-6 py-3 text-sm font-semibold text-foreground hover:border-primary/50"
        >
          Back
        </button>
        <button
          type="button"
          onClick={handleNext}
          className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-elevation-2 transition hover:shadow-elevation-3"
        >
          Continue
        </button>
      </div>
    </div>
  );
}
