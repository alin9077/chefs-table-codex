import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { z } from "zod";

import { getSupabaseRouteHandlerClient } from "@/lib/supabase/server";

const reorderSchema = z.object({
  restaurantId: z.string().uuid(),
  order: z.array(z.string().uuid()),
});

export async function POST(request: NextRequest) {
  const payload = await request.json().catch(() => null);
  const parsed = reorderSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid payload" },
      { status: 400 }
    );
  }

  const supabase = getSupabaseRouteHandlerClient(cookies());

  const updates = parsed.data.order.map((id, index) =>
    supabase
      .from("menu_items")
      .update({ display_order: index })
      .eq("id", id)
  );

  const results = await Promise.all(updates);
  const hasError = results.some(({ error }) => error);

  if (hasError) {
    return NextResponse.json(
      { error: "Unable to reorder dishes." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}

