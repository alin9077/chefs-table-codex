import { z } from "zod";
import { type NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

import { getSupabaseRouteHandlerClient } from "@/lib/supabase/server";

const bodySchema = z.object({
  heroImageUrl: z.string().url().optional().nullable(),
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  location: z.any().optional(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const payload = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid payload" },
      { status: 400 }
    );
  }

  const supabase = getSupabaseRouteHandlerClient(cookies());

  const updates: any = {};
  if (parsed.data.heroImageUrl !== undefined) updates.hero_image_url = parsed.data.heroImageUrl;
  if (parsed.data.name !== undefined) updates.name = parsed.data.name;
  if (parsed.data.description !== undefined) updates.description = parsed.data.description;
  if (parsed.data.location !== undefined) updates.location = parsed.data.location;

  if (Object.keys(updates).length === 0) {
      return NextResponse.json({ success: true }); // No updates needed
  }

  const { error } = await supabase
    .from("restaurants")
    .update(updates)
    .eq("id", params.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
