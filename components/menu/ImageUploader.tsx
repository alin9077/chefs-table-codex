"use client";

import { useRef, useState } from "react";
import { Loader2, MagicWand, UploadCloud } from "lucide-react";

type ImageUploaderProps = {
  dishName: string;
  description: string;
  onUploaded: (urls: string[]) => void;
};

export function ImageUploader({
  dishName,
  description,
  onUploaded,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleUpload = async (files: FileList | null) => {
    if (!files?.length) return;
    setIsUploading(true);
    setStatus(null);

    const uploads = await Promise.all(
      Array.from(files).map(async (file) => {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("folder", "gallery");
        const response = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        if (!response.ok) {
          const message =
            (await response.json().catch(() => null))?.error ??
            "Upload failed.";
          throw new Error(message);
        }

        const data = await response.json();
        return data.publicUrl as string;
      })
    ).catch((error) => {
      setStatus(error instanceof Error ? error.message : "Upload failed.");
      return [];
    });

    if (uploads.length) {
      onUploaded(uploads);
      setStatus(`Uploaded ${uploads.length} image(s).`);
    }

    setIsUploading(false);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    setStatus(null);
    const response = await fetch("/api/generate-image", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: dishName,
        description,
      }),
    });
    setIsGenerating(false);

    if (!response.ok) {
      const message =
        (await response.json().catch(() => null))?.error ??
        "Generation failed.";
      setStatus(message);
      return;
    }
    const data = await response.json();
    onUploaded(data.urls ?? []);
    setStatus(`Generated ${data.urls?.length ?? 0} image(s).`);
  };

  return (
    <div className="space-y-3 rounded-3xl border border-dashed border-outline/40 bg-surface-container-high px-4 py-5">
      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className={cn(
             "inline-flex items-center gap-2 rounded-full border border-outline/50 px-4 py-2 text-sm font-semibold text-foreground hover:border-primary/40",
             isUploading && "opacity-70 cursor-wait"
          )}
        >
          {isUploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <UploadCloud className="h-4 w-4" />
          )}
          Upload photos
        </button>
        <button
          type="button"
          onClick={handleGenerate}
          className={cn(
            "inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-elevation-2",
            isGenerating && "opacity-70 cursor-wait"
          )}
        >
          {isGenerating ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <MagicWand className="h-4 w-4" />
          )}
          Generate with AI
        </button>
      </div>
      <input
        type="file"
        multiple
        accept="image/*"
        ref={inputRef}
        className="hidden"
        onChange={(event) => handleUpload(event.target.files)}
      />
      <p className="text-xs text-foreground/60">
        Upload reference shots or auto-create SDXL renders tailored to this
        dish.
      </p>
      {status && (
        <p className="text-xs text-foreground/70">
          {status}
        </p>
      )}
    </div>
  );
}

