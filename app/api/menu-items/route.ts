import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { z } from "zod";

import { mapMenuItemRow } from "@/lib/menu/utils";
import { getSupabaseRouteHandlerClient } from "@/lib/supabase/server";

const createSchema = z.object({
  restaurantId: z.string().uuid(),
  displayOrder: z.number().int().min(0),
});

export async function POST(request: NextRequest) {
  const payload = await request.json().catch(() => null);
  const parsed = createSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid payload" },
      { status: 400 }
    );
  }

  const supabase = getSupabaseRouteHandlerClient(cookies());
  const { data, error } = await supabase
    .from("menu_items")
    .insert({
      restaurant_id: parsed.data.restaurantId,
      name: "New Dish",
      description: "Describe this dish...",
      price: 0,
      category: "other",
      display_order: parsed.data.displayOrder,
      is_featured: false,
    })
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message ?? "Unable to create dish." },
      { status: 500 }
    );
  }

  return NextResponse.json(mapMenuItemRow(data));
}

