import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { z } from "zod";

import { mapMenuItemRow } from "@/lib/menu/utils";
import { getSupabaseRouteHandlerClient } from "@/lib/supabase/server";
import { menuCategoryEnum } from "@/types/menu";

const updateSchema = z.object({
  data: z
    .object({
      name: z.string().min(2).optional(),
      description: z.string().min(5).optional(),
      price: z.number().min(0).optional(),
      category: menuCategoryEnum.optional(),
      story: z.string().optional(),
      isFeatured: z.boolean().optional(),
      images: z.array(z.string().url()).optional(),
    })
    .transform((val) => {
      const { isFeatured, ...rest } = val;
      return {
        ...rest,
        ...(typeof isFeatured === "boolean"
          ? { is_featured: isFeatured }
          : {}),
      };
    }),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const body = await request.json().catch(() => null);
  const parsed = updateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid payload" },
      { status: 400 }
    );
  }

  const supabase = getSupabaseRouteHandlerClient(cookies());
  const { data, error } = await supabase
    .from("menu_items")
    .update({
      ...parsed.data.data,
    })
    .eq("id", params.id)
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message ?? "Unable to update dish." },
      { status: 500 }
    );
  }

  return NextResponse.json(mapMenuItemRow(data));
}

