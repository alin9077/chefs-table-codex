import { randomUUID } from "crypto";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { getSupabaseServiceRoleClient } from "@/lib/supabase/server";
import {
  sanitizeFolderSegment,
  validateMenuFile,
  type UploadedAsset,
} from "@/lib/upload";

const BUCKET = "menu-media";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const file = formData.get("file");

  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: "Missing file" }, { status: 400 });
  }

  const validation = validateMenuFile(file);
  if (!validation.ok) {
    return NextResponse.json({ error: validation.message }, { status: 400 });
  }

  const folder = sanitizeFolderSegment(
    (formData.get("folder") as string | null) ?? "drafts"
  );

  const extension = file.name.split(".").pop() ?? "bin";
  const fileName = `${folder}/${Date.now()}-${randomUUID()}.${extension}`;

  const supabase = getSupabaseServiceRoleClient();
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(fileName, buffer, {
      contentType: file.type,
      upsert: true,
    });

  if (uploadError) {
    return NextResponse.json(
      { error: uploadError.message },
      { status: 500 }
    );
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from(BUCKET).getPublicUrl(fileName);

  const payload: UploadedAsset = {
    fileName: file.name,
    size: file.size,
    mimeType: file.type,
    storagePath: fileName,
    publicUrl,
  };

  return NextResponse.json(payload);
}

