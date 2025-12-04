import type { UploadedAsset } from "@/lib/upload";
import type { MenuItem } from "@/types/menu";

export type UploadState = {
  method: "file" | "url" | null;
  url: string;
  fileName: string | null;
  asset?: UploadedAsset | null;
  urlValidated: boolean;
  extractionStatus: "idle" | "running" | "success" | "error";
  extractionError: string | null;
  extractionMessage: string | null;
  extractedItems: MenuItem[];
  generatedDescription?: string;
  generatedSpecialties?: string[];
};

export type ReviewState = {
  restaurantName: string;
  tagline: string;
  specialties: string[];
  heroImageUrl?: string;
  heroImageHistory?: string[];
};

export type PublishState = {
  slug: string;
  isPublic: boolean;
  autoShare: boolean;
  termsAccepted: boolean;
};

export type OnboardingState = {
  upload: UploadState;
  review: ReviewState;
  publish: PublishState;
};

export type StepComponentProps<T> = {
  value: T;
  state: OnboardingState;
  onChange: (value: Partial<T>) => void;
  onNext: () => void;
  onBack: () => void;
  isValid: boolean;
  isLastStep: boolean;
  hasCompleted: boolean;
};
