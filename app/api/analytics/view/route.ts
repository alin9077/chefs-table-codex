import { NextResponse } from "next/server";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";

import { getSupabaseServiceRoleClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

const schema = z.object({
  restaurantId: z.string().uuid(),
});

export async function POST(request: Request) {
  const payload = await request.json().catch(() => null);
  const parsed = schema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid body" },
      { status: 400 }
    );
  }

  const supabase = getSupabaseServiceRoleClient();
  const { error } = await supabase.rpc("increment_restaurant_view", {
    rest_id: parsed.data.restaurantId,
  });

  if (error) {
    if (isMissingFunctionError(error.message)) {
      const fallbackError = await incrementViewCountDirectly(
        supabase,
        parsed.data.restaurantId
      );

      if (!fallbackError) {
        return NextResponse.json({ ok: true, fallback: true });
      }

      console.error("[analytics] Fallback view increment failed:", fallbackError);
    } else {
      console.error("[analytics] Failed to record view via RPC:", error);
    }

    return NextResponse.json(
      { error: "Unable to record view at this time." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}

const isMissingFunctionError = (message?: string) =>
  typeof message === "string" &&
  message.includes("Could not find the function");

const incrementViewCountDirectly = async (
  supabase: SupabaseClient<Database>,
  restaurantId: string
) => {
  const { data, error } = await supabase
    .from("restaurants")
    .select("view_count")
    .eq("id", restaurantId)
    .maybeSingle();

  if (error || !data) {
    return error ?? new Error("Restaurant not found");
  }

  const nextCount = (data.view_count ?? 0) + 1;
  const { error: updateError } = await supabase
    .from("restaurants")
    .update({ view_count: nextCount })
    .eq("id", restaurantId);

  return updateError ?? null;
};

