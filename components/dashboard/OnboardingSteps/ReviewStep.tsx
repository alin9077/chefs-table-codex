"use client";

import { useState } from "react";

import { cn } from "@/lib/utils";

import type { ReviewState, StepComponentProps } from "./types";

export function ReviewStep({
  value,
  onChange,
  onNext,
  onBack,
  isValid,
}: StepComponentProps<ReviewState>) {
  const [chipDraft, setChipDraft] = useState("");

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

  return (
    <div className="space-y-8">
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
            className="w-full rounded-2xl border border-outline/60 bg-surface-container-high px-4 py-3 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
          />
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
            className="w-full rounded-2xl border border-outline/60 bg-surface-container-high px-4 py-3 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
          />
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
          onClick={onNext}
          disabled={!isValid}
          className={cn(
            "rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-elevation-2 transition hover:shadow-elevation-3",
            !isValid && "cursor-not-allowed opacity-60"
          )}
        >
          Continue
        </button>
      </div>
    </div>
  );
}

