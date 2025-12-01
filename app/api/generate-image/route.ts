import { randomUUID } from "crypto";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { z } from "zod";

import { generateDishImages } from "@/lib/replicate/generate-image";
import { getSupabaseRouteHandlerClient } from "@/lib/supabase/server";

const bodySchema = z.object({
  name: z.string().min(2),
  description: z.string().min(5),
  restaurantId: z.string().uuid().optional(),
});

export async function POST(request: NextRequest) {
  const payload = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid payload" },
      { status: 400 }
    );
  }

  try {
    const urls = await generateDishImages(parsed.data);
    const uploaded = await uploadImages(urls, parsed.data.restaurantId);
    return NextResponse.json({ urls: uploaded });
  } catch (error) {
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

const uploadImages = async (urls: string[], restaurantId?: string) => {
  const supabase = getSupabaseRouteHandlerClient(cookies());
  const folder = restaurantId ?? "ai-shared";

  const uploads = await Promise.all(
    urls.map(async (url) => {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error("Failed to download generated image.");
      }
      const buffer = Buffer.from(await response.arrayBuffer());
      const path = `${folder}/ai-${Date.now()}-${randomUUID()}.png`;
      const { error } = await supabase.storage
        .from("menu-media")
        .upload(path, buffer, {
          contentType: "image/png",
          upsert: true,
        });

      if (error) {
        throw new Error(error.message);
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from("menu-media").getPublicUrl(path);

      return publicUrl;
    })
  );

  return uploads;
};

