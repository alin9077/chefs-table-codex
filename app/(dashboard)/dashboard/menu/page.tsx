import { redirect } from "next/navigation";

import { MenuEditor } from "@/components/menu/MenuEditor";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import { getCurrentSession } from "@/lib/auth";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { mapMenuItemRow } from "@/lib/menu/utils";

export default async function MenuManagementPage() {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/login");
  }

  const supabase = getSupabaseServerClient();

  const { data: restaurant, error: restaurantError } = await supabase
    .from("restaurants")
    .select("id, name")
    .eq("owner_id", session.user.id)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (restaurantError) {
    throw new Error(restaurantError.message);
  }

  if (!restaurant) {
    return (
      <div className="px-6 py-16">
        <div className="rounded-[32px] border border-dashed border-outline/40 bg-surface-container-high px-6 py-10 text-center">
          <h2 className="font-display text-2xl text-foreground">
            Create a restaurant first
          </h2>
          <p className="mt-2 text-sm text-foreground/70">
            Once you complete onboarding and define your restaurant profile,
            the menu editor will unlock here.
          </p>
        </div>
      </div>
    );
  }

  const { data: menuItems, error: menuError } = await supabase
    .from("menu_items")
    .select("*")
    .eq("restaurant_id", restaurant.id)
    .order("display_order", { ascending: true });

  if (menuError) {
    throw new Error(menuError.message);
  }

  const formattedItems = (menuItems ?? []).map(mapMenuItemRow);

  return (
    <div className="space-y-8 px-6 py-16">
      <ErrorBoundary fallback={<p>Unable to load menu editor.</p>}>
        <MenuEditor
          restaurantId={restaurant.id}
          restaurantName={restaurant.name}
          initialItems={formattedItems}
        />
      </ErrorBoundary>
    </div>
  );
}

