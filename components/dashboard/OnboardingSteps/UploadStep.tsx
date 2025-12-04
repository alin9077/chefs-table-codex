"use client";

import { Link2, UploadCloud } from "lucide-react";
import { useState } from "react";

import { ExtractionError } from "@/components/menu/ExtractionError";
import { ExtractionProgress } from "@/components/menu/ExtractionProgress";
import { FileUploader } from "@/components/menu/FileUploader";
import { URLIngestionForm } from "@/components/menu/URLIngestionForm";
import { cn } from "@/lib/utils";

import type { StepComponentProps, UploadState } from "./types";

const methodCards = [
  {
    id: "file" as const,
    title: "Upload file",
    description: "PDF, PNG, or JPEG. Ideal for scanned menus.",
    icon: UploadCloud,
  },
  {
    id: "url" as const,
    title: "Paste URL",
    description: "We fetch the HTML, detect sections, and auto-split items.",
    icon: Link2,
  },
];

export function UploadStep({
  value,
  onChange,
  onNext,
  isValid,
  state,
}: StepComponentProps<UploadState>) {
  const [showValidation, setShowValidation] = useState(false);

  const sourceUrl =
    value.method === "file" ? value.asset?.publicUrl : value.url;

  const handleNext = () => {
    if (!isValid) {
      setShowValidation(true);
      return;
    }
    onNext();
  };

  const handleExtraction = async () => {
    if (!sourceUrl) return;
    onChange({
      extractionStatus: "running",
      extractionError: null,
      extractionMessage: "Sending menu to Gemini…",
    });

    try {
      const response = await fetch("/api/extract-menu", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          restaurantName: state.review.restaurantName,
          sourceType: "url",
          payload: {
            publicUrl: sourceUrl,
          },
        }),
      });

      if (!response.ok) {
        const message =
          (await response.json().catch(() => null))?.error ??
          "Extraction failed.";
        throw new Error(message);
      }

      const data = await response.json();
      onChange({
        extractionStatus: "success",
        extractionMessage: `Identified ${data.items.length} dishes.`,
        extractedItems: data.items,
        generatedDescription: data.restaurantDescription,
        generatedSpecialties: data.specialties,
      });
    } catch (error) {
      onChange({
        extractionStatus: "error",
        extractionError:
          error instanceof Error ? error.message : "Extraction failed.",
      });
    }
  };

  const handleMethodSelect = (method: UploadState["method"]) => {
    onChange({ method });
  };

  const handleValidatedUrl = async (url: string) => {
    onChange({
      url,
      urlValidated: true,
      method: "url",
      extractionStatus: "idle",
      extractionError: null,
      extractionMessage: null,
      extractedItems: [],
    });
  };

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2">
        {methodCards.map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={() => handleMethodSelect(card.id)}
            className={cn(
              "flex flex-col gap-3 rounded-3xl border px-4 py-5 text-left transition",
              value.method === card.id
                ? "border-primary/40 bg-primary/10"
                : "border-outline/40 bg-surface-container-high hover:border-primary/30"
            )}
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <card.icon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-base font-semibold text-foreground">
                {card.title}
              </p>
              <p className="text-sm text-foreground/60">{card.description}</p>
            </div>
          </button>
        ))}
      </div>

      {value.method === "file" && (
        <FileUploader
          onUploaded={(asset) =>
            onChange({
              fileName: asset.fileName,
              asset,
              method: "file",
              extractionStatus: "idle",
              extractionError: null,
              extractionMessage: null,
              extractedItems: [],
            })
          }
          defaultAsset={value.asset ?? undefined}
        />
      )}

      {value.method === "url" && (
        <div className="space-y-3">
          <URLIngestionForm
            value={value.url}
            onChange={(val) =>
              onChange({
                url: val,
                urlValidated: false,
                extractionStatus: "idle",
                extractionError: null,
                extractionMessage: null,
                extractedItems: [],
              })
            }
            onValidated={handleValidatedUrl}
          />
          {value.urlValidated && (
            <p className="rounded-2xl border border-primary/30 bg-primary/10 px-4 py-2 text-xs text-primary">
              Link validated. Continue to extraction.
            </p>
          )}
        </div>
      )}

      {(value.extractionStatus === "running" ||
        value.extractionStatus === "success") && (
        <ExtractionProgress
          status={
            value.extractionStatus === "running" ? "running" : "success"
          }
          message={value.extractionMessage}
          itemsCount={value.extractedItems.length}
        />
      )}

      {value.extractionStatus === "error" && value.extractionError && (
        <ExtractionError
          message={value.extractionError}
          onRetry={handleExtraction}
        />
      )}

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={handleExtraction}
          disabled={
            !sourceUrl ||
            value.extractionStatus === "running" ||
            (value.method === "url" && !value.urlValidated) ||
            (value.method === "file" && !value.asset)
          }
          className={cn(
            "rounded-full border border-outline/60 px-5 py-2 text-sm font-semibold text-foreground transition hover:border-primary/60",
            (!sourceUrl ||
              value.extractionStatus === "running" ||
              (value.method === "url" && !value.urlValidated) ||
              (value.method === "file" && !value.asset)) &&
              "cursor-not-allowed opacity-60"
          )}
        >
          {value.extractionStatus === "running"
            ? "Analyzing…"
            : "Run AI extraction"}
        </button>
      </div>

      <div className="flex flex-col items-end gap-2">
        <button
          type="button"
          onClick={handleNext}
          className={cn(
            "rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-elevation-2 transition hover:shadow-elevation-3"
          )}
        >
          Continue
        </button>
        {showValidation && !isValid && (
            <p className="text-xs text-destructive">
                {!value.method ? "Please select an upload method." :
                 value.method === "url" && !value.urlValidated ? "Please validate your URL." :
                 value.method === "file" && !value.asset ? "Please upload a file." :
                 value.extractionStatus !== "success" ? "Please run AI extraction to continue." :
                 "Please complete the upload step."}
            </p>
        )}
      </div>
    </div>
  );
}

