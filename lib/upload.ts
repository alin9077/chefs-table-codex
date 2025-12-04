export const MAX_FILE_SIZE_MB = 25;
export const SUPPORTED_FILE_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
] as const;

export type SupportedFileType = (typeof SUPPORTED_FILE_TYPES)[number];

export type UploadedAsset = {
  fileName: string;
  size: number;
  mimeType: string;
  storagePath: string;
  publicUrl: string;
};

export const bytesToMb = (size: number) => +(size / (1024 * 1024)).toFixed(2);

export const validateMenuFile = (file: File) => {
  if (!SUPPORTED_FILE_TYPES.includes(file.type as SupportedFileType)) {
    return {
      ok: false,
      message: "Only PDF, JPG, PNG, WEBP, or HEIC files are supported.",
    };
  }

  if (bytesToMb(file.size) > MAX_FILE_SIZE_MB) {
    return {
      ok: false,
      message: `Files must be under ${MAX_FILE_SIZE_MB}MB.`,
    };
  }

  return { ok: true as const };
};

export const sanitizeFolderSegment = (value: string) =>
  value.replace(/[^a-zA-Z0-9/_-]/g, "");

