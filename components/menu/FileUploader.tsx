"use client";

import { useCallback, useRef, useState } from "react";
import { CheckCircle2, Loader2, UploadCloud } from "lucide-react";

import {
  MAX_FILE_SIZE_MB,
  SUPPORTED_FILE_TYPES,
  type UploadedAsset,
  validateMenuFile,
} from "@/lib/upload";
import { cn } from "@/lib/utils";

type FileUploaderProps = {
  folder?: string;
  onUploaded: (asset: UploadedAsset) => void;
  defaultAsset?: UploadedAsset | null;
};

export function FileUploader({
  folder = "drafts",
  onUploaded,
  defaultAsset = null,
}: FileUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [asset, setAsset] = useState<UploadedAsset | null>(defaultAsset);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = useCallback(
    async (file: File) => {
      const validation = validateMenuFile(file);
      if (!validation.ok) {
        setError(validation.message);
        return;
      }

      setError(null);
      setIsUploading(true);

      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      setIsUploading(false);

      if (!response.ok) {
        const message =
          (await response.json().catch(() => null))?.error ??
          "Upload failed. Please try again.";
        setError(message);
        return;
      }

      const data = (await response.json()) as UploadedAsset;
      setAsset(data);
      onUploaded(data);
    },
    [folder, onUploaded]
  );

  const onInputChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ): Promise<void> => {
    const file = event.target.files?.[0];
    if (!file) return;
    await handleFile(file);
    event.target.value = "";
  };

  const onDrop = async (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (!file) return;
    await handleFile(file);
  };

  const hint = asset
    ? `${asset.fileName} · ${(asset.size / (1024 * 1024)).toFixed(2)}MB`
    : `PDF, JPG, PNG, WEBP, HEIC (${MAX_FILE_SIZE_MB}MB max)`;

  return (
    <div className="space-y-3">
      <label
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        className={cn(
          "flex flex-col items-center gap-3 rounded-3xl border border-dashed px-6 py-10 text-center transition",
          isDragging
            ? "border-primary bg-primary/5"
            : "border-outline/60 bg-surface-container-high"
        )}
      >
        <UploadCloud className="h-8 w-8 text-primary" />
        <div className="space-y-1">
          <p className="text-base font-semibold text-foreground">
            Drag & drop menu file
          </p>
          <p className="text-sm text-foreground/60">{hint}</p>
        </div>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="rounded-full border border-outline/50 px-4 py-2 text-sm font-medium text-foreground hover:border-primary/50"
        >
          Browse files
        </button>
        <input
          ref={inputRef}
          type="file"
          accept={SUPPORTED_FILE_TYPES.join(",")}
          onChange={onInputChange}
          className="hidden"
        />
      </label>

      {isUploading && (
        <p className="flex items-center gap-2 text-sm text-foreground/70">
          <Loader2 className="h-4 w-4 animate-spin" />
          Uploading…
        </p>
      )}

      {asset && !isUploading && (
        <p className="flex items-center gap-2 rounded-2xl border border-primary/40 bg-primary/10 px-4 py-3 text-sm text-primary">
          <CheckCircle2 className="h-4 w-4" />
          Upload complete. Ready for extraction.
        </p>
      )}

      {error && (
        <p className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

