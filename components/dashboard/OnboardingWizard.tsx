"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2 } from "lucide-react";

import { PublishStep } from "@/components/dashboard/OnboardingSteps/PublishStep";
import { ReviewStep } from "@/components/dashboard/OnboardingSteps/ReviewStep";
import { UploadStep } from "@/components/dashboard/OnboardingSteps/UploadStep";
import {
  type OnboardingState,
  type PublishState,
  type ReviewState,
  type UploadState,
} from "@/components/dashboard/OnboardingSteps/types";
import { cn } from "@/lib/utils";

type StepId = keyof OnboardingState;

type StepDefinition = {
  id: StepId;
  title: string;
  description: string;
  validate: (state: OnboardingState) => boolean;
};

const initialState: OnboardingState = {
  upload: {
    method: null,
    url: "",
    fileName: null,
    asset: null,
    urlValidated: false,
    extractionStatus: "idle",
    extractionError: null,
    extractionMessage: null,
    extractedItems: [],
  },
  review: {
    restaurantName: "",
    tagline: "",
    specialties: [],
  },
  publish: {
    slug: "",
    isPublic: true,
    autoShare: true,
    termsAccepted: false,
  },
};

const steps: StepDefinition[] = [
  {
    id: "upload",
    title: "Upload menu",
    description:
      "Drop a PDF/image or paste a link so our AI can parse each dish precisely.",
    validate: (state) =>
      !!state.upload.method &&
      (state.upload.method === "file"
        ? Boolean(state.upload.asset)
        : state.upload.urlValidated) &&
      state.upload.extractionStatus === "success",
  },
  {
    id: "review",
    title: "Review & edit",
    description:
      "Confirm restaurant details, hero copy, and specialties before publishing.",
    validate: (state) =>
      state.review.restaurantName.trim().length > 2 &&
      state.review.tagline.trim().length > 10,
  },
  {
    id: "publish",
    title: "Publish",
    description:
      "Pick a link, confirm visibility, and push your menu live.",
    validate: (state) =>
      /^[a-z0-9-]+$/.test(state.publish.slug) && state.publish.termsAccepted,
  },
];

const stepComponentMap: Record<
  StepId,
  (props: {
    value: OnboardingState[StepId];
    state: OnboardingState;
    onChange: (value: Partial<OnboardingState[StepId]>) => void;
    onNext: () => void;
    onBack: () => void;
    isValid: boolean;
    isLastStep: boolean;
    hasCompleted: boolean;
  }) => JSX.Element
> = {
  upload: UploadStep,
  review: ReviewStep,
  publish: PublishStep,
};

import { SignupBanner } from "@/components/onboarding/SignupBanner";
import { OnboardingCollapsedBar } from "@/components/dashboard/OnboardingCollapsedBar";
import { OnboardingModal } from "@/components/dashboard/OnboardingModal";

// Key for local storage persistence
const ONBOARDING_STORAGE_KEY = "chefs-table-onboarding-state";

export function OnboardingWizard({ hasItems = false }: { hasItems?: boolean }) {
  const [state, setState] = useState<OnboardingState>(initialState);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [hasCompleted, setHasCompleted] = useState(false);
  // Add initialized state to prevent hydration mismatch
  const [isInitialized, setIsInitialized] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const currentStep = steps[currentIndex];
  const StepComponent = stepComponentMap[currentStep.id];

  const isValid = currentStep.validate(state);
  const progress = ((currentIndex + (isValid ? 1 : 0)) / steps.length) * 100;

  // Load state from local storage on mount
  useEffect(() => {
    const savedState = localStorage.getItem(ONBOARDING_STORAGE_KEY);
    let initialIndex = 0;
    
    if (savedState) {
      try {
        const parsed = JSON.parse(savedState);
        // Deep merge or validate could be added here, for now simplistic restore
        setState(prev => ({ ...prev, ...parsed }));
        
        if (parsed.upload?.extractionStatus === "success") {
           initialIndex = 1;
        }
      } catch (e) {
        console.error("Failed to restore onboarding state", e);
      }
    }

    // If we have items, we should skip the upload step if we were going to be on it
    if (hasItems && initialIndex === 0) {
      initialIndex = 1;
    }

    setCurrentIndex(initialIndex);
    setIsInitialized(true);
  }, [hasItems]);

  // Save state to local storage whenever it changes
  useEffect(() => {
    if (isInitialized) {
      localStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(state));
    }
  }, [state, isInitialized]);

  useEffect(() => {
    if (state.publish.slug.trim().length === 0) {
      const suggested = slugify(state.review.restaurantName);
      if (suggested) {
        setState((prev) => ({
          ...prev,
          publish: {
            ...prev.publish,
            slug: suggested,
          },
        }));
      }
    }
    // only run when restaurant name changes and slug empty
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.review.restaurantName]);

  const handleChange = <K extends StepId>(
    id: K,
    partial: Partial<OnboardingState[K]>
  ) => {
    setState((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        ...partial,
      },
    }));
  };

  const handleNext = () => {
    if (!isValid) return;

    if (currentIndex === steps.length - 1) {
      setHasCompleted(true);
      setIsModalOpen(false); // Close modal on completion
      // Clear local storage on completion? Maybe wait until actual publish logic succeeds.
      // localStorage.removeItem(ONBOARDING_STORAGE_KEY); 
      return;
    }

    // Pre-fill review state with generated content if available and fields are empty
    if (currentStep.id === "upload" && state.upload.extractionStatus === "success") {
      const generatedDesc = state.upload.generatedDescription;
      const generatedSpecs = state.upload.generatedSpecialties;
      
      if (generatedDesc || (generatedSpecs && generatedSpecs.length > 0)) {
        setState((prev) => ({
          ...prev,
          review: {
            ...prev.review,
            tagline: !prev.review.tagline && generatedDesc ? generatedDesc : prev.review.tagline,
            specialties: prev.review.specialties.length === 0 && generatedSpecs ? generatedSpecs : prev.review.specialties,
          },
        }));
      }
    }

    setCurrentIndex((idx) => Math.min(idx + 1, steps.length - 1));
  };

  const handleBack = () => {
    // If we have items already, don't allow going back to upload step (index 0)
    const minIndex = hasItems ? 1 : 0;
    setCurrentIndex((idx) => Math.max(idx - 1, minIndex));
  };

  if (!isInitialized) {
      return null; // or a skeleton loader
  }

  // Render content function to reuse between inline and modal views
  const renderContent = () => (
    <section className={cn(
      "bg-surface-container shadow-elevation-3 transition-all",
      // Only apply rounding/padding if NOT inside the modal (modal handles its own container styles)
      !isModalOpen && "rounded-[36px] p-8" 
    )}>
      <header className="mb-10 space-y-4">
        {state.upload.extractionStatus === "success" && (
           <div className="mb-6">
             <SignupBanner />
           </div>
        )}
        <p className="text-sm uppercase tracking-[0.4em] text-foreground/60">
          Onboarding
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-3xl text-foreground">
              {currentStep.title}
            </h2>
            <p className="text-sm text-foreground/60">
              {currentStep.description}
            </p>
          </div>
          <div className="text-sm text-foreground/60">
            Step {currentIndex + 1} of {steps.length}
          </div>
        </div>
        <div className="h-2 rounded-full bg-surface-container-high">
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        {hasCompleted && (
          <div className="flex items-center gap-3 rounded-2xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm text-primary">
            <CheckCircle2 className="h-5 w-5" />
            Your menu workspace is ready. Head to the editor to begin curation.
          </div>
        )}
      </header>

      <ol className="mb-8 flex flex-col gap-4 md:flex-row">
        {steps.map((step, index) => (
          <li
            key={step.id}
            className={cn(
              "flex flex-1 items-center gap-3 rounded-3xl border px-4 py-3 transition",
              index === currentIndex
                ? "border-primary/40 bg-primary/5"
                : "border-outline/50 bg-surface-container-high"
            )}
          >
            <span
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold",
                index <= currentIndex
                  ? "bg-primary text-primary-foreground"
                  : "bg-outline/30 text-foreground/70"
              )}
            >
              {index + 1}
            </span>
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-foreground">
              {step.title}
              </span>
              <span className="text-xs text-foreground/60">
              {step.description}
              </span>
            </div>
          </li>
        ))}
      </ol>

      <StepComponent
        value={state[currentStep.id]}
        state={state}
        onChange={(partial) => handleChange(currentStep.id, partial)}
        onNext={handleNext}
        onBack={handleBack}
        isValid={isValid}
        isLastStep={currentIndex === steps.length - 1}
        hasCompleted={hasCompleted}
      />
    </section>
  );

  // If we have items (post-upload phase)
  if (hasItems) {
    if (hasCompleted) return null; // Hide everything if completed

    return (
      <>
        {/* Collapsed Bar */}
        <OnboardingCollapsedBar 
          remainingSteps={steps.length - currentIndex}
          totalSteps={steps.length}
          onClick={() => setIsModalOpen(true)}
        />

        {/* Modal */}
        <OnboardingModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
          {renderContent()}
        </OnboardingModal>
      </>
    );
  }

  // Default: Upload phase (inline)
  return renderContent();
}

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
