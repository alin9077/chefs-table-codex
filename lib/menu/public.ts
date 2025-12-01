import { cache } from "react";

import { mapMenuItemRow } from "@/lib/menu/utils";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { MenuItemEntity } from "@/types/menu";

type PublicRestaurant = {
  id: string;
  name: string;
  description: string | null;
  slug: string;
  originStory: string | null;
  specialties: string[] | null;
  location: Record<string, unknown> | null;
  heroImageUrl: string | null;
  logoUrl: string | null;
  viewCount: number;
};

export type PublicMenuData = {
  restaurant: PublicRestaurant;
  menuItems: MenuItemEntity[];
};

export const getPublicMenuBySlug = cache(async (slug: string) => {
  const supabase = getSupabaseServerClient();

  const { data: restaurant, error } = await supabase
    .from("restaurants")
    .select(
      "id, name, description, slug, origin_story, specialties, location, hero_image_url, logo_url, view_count"
    )
    .eq("slug", slug)
    .maybeSingle();

  if (error || !restaurant) {
    return null;
  }

  const { data: menuItems } = await supabase
    .from("menu_items")
    .select("*")
    .eq("restaurant_id", restaurant.id)
    .order("display_order", { ascending: true });

  return {
    restaurant: {
      id: restaurant.id,
      name: restaurant.name,
      description: restaurant.description,
      slug: restaurant.slug,
      originStory: restaurant.origin_story,
      specialties: restaurant.specialties,
      location: restaurant.location,
      heroImageUrl: restaurant.hero_image_url,
      logoUrl: restaurant.logo_url,
      viewCount: restaurant.view_count ?? 0,
    },
    menuItems: (menuItems ?? []).map(mapMenuItemRow),
  } as PublicMenuData;
});

