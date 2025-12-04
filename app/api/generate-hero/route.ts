import { randomUUID } from "crypto";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { z } from "zod";

import { generateHeroImage } from "@/lib/gemini/generate-hero";
import { getSupabaseServiceRoleClient } from "@/lib/supabase/server";

const bodySchema = z.object({
  buildingType: z.string(),
  facade: z.string(),
  configuration: z.string(),
  surroundings: z.string(),
  style: z.string().optional(),
  restaurantId: z.string().uuid().optional(),
  location: z.any().optional(),
});

export async function POST(request: NextRequest) {
  const payload = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(payload);

  if (!parsed.success) {
    console.error("[API] Invalid payload:", parsed.error);
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid payload" },
      { status: 400 }
    );
  }

  try {
    console.log("[API] Starting hero generation for:", parsed.data);
    const images = await generateHeroImage(parsed.data);
    console.log(`[API] Generated ${images.length} images, starting upload...`);
    
    const uploaded = await uploadImages(images, parsed.data.restaurantId);
    console.log("[API] Upload successful:", uploaded);
    
    return NextResponse.json({ urls: uploaded });
  } catch (error) {
    console.error("[API] Hero generation error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to generate imagery.",
      },
      { status: 500 }
    );
  }
}

const uploadImages = async (inputs: string[], restaurantId?: string) => {
  // Use service role client to bypass RLS for uploads, as this is a server-side operation
  // initiated by an authenticated user but we don't need to check ownership of the *folder*
  // for the generic "ai-hero-shared" folder.
  const supabase = getSupabaseServiceRoleClient();
  const folder = restaurantId ?? "ai-hero-shared";

  const uploads = await Promise.all(
    inputs.map(async (input, idx) => {
      let buffer: Buffer;
      let contentType = "image/png";

      try {
        if (input.startsWith("data:")) {
          // Handle Base64 Data URI
          const matches = input.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
          if (!matches || matches.length !== 3) {
            throw new Error("Invalid base64 string");
          }
          contentType = matches[1];
          buffer = Buffer.from(matches[2], "base64");
        } else {
          // Handle URL
          const response = await fetch(input);
          if (!response.ok) {
            throw new Error(`Failed to download generated image. Status: ${response.status}`);
          }
          buffer = Buffer.from(await response.arrayBuffer());
          const headerType = response.headers.get("content-type");
          if (headerType) contentType = headerType;
        }

        const ext = contentType.split("/")[1] ?? "png";
        const path = `${folder}/hero-${Date.now()}-${randomUUID()}.${ext}`;
        
        console.log(`[Upload] Uploading image ${idx + 1} to ${path} (${contentType})`);

        const { error } = await supabase.storage
          .from("menu-media")
          .upload(path, buffer, {
            contentType,
            upsert: true,
          });

        if (error) {
          console.error(`[Upload] Supabase error for ${path}:`, error);
          throw new Error(`Supabase upload failed: ${error.message}`);
        }

        const {
          data: { publicUrl },
        } = supabase.storage.from("menu-media").getPublicUrl(path);

        return publicUrl;
      } catch (err) {
        console.error(`[Upload] Failed to process image ${idx + 1}:`, err);
        throw err;
      }
    })
  );

  return uploads;
};
