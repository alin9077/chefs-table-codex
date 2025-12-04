import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { MenuList } from "@/components/public/MenuList";
import { RestaurantHero } from "@/components/public/RestaurantHero";
import { ViewTracker } from "@/components/public/ViewTracker";
import { getPublicMenuBySlug } from "@/lib/menu/public";
import { getCurrentUser } from "@/lib/auth";
import { getSupabaseServerClient } from "@/lib/supabase/server";

type PageProps = {
  params: {
    slug: string;
  };
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const data = await getPublicMenuBySlug(params.slug);
  if (!data) {
    return {};
  }

  const description =
    data.restaurant.description ??
    "Explore an immersive Chef's Table experience.";

  return {
    title: `${data.restaurant.name} · Chef's Table`,
    description,
    openGraph: {
      title: `${data.restaurant.name} · Chef's Table`,
      description,
      images: [data.restaurant.heroImageUrl ?? "/og-image.png"],
    },
    twitter: {
      card: "summary_large_image",
      title: `${data.restaurant.name} · Chef's Table`,
      description,
      images: [data.restaurant.heroImageUrl ?? "/og-image.png"],
    },
  };
}

export default async function PublicMenuPage({ params }: PageProps) {
  const data = await getPublicMenuBySlug(params.slug);
  if (!data) {
    notFound();
  }

  // Enable controls only for the demo menu
  const showControls = params.slug === "demo";
  
  // Check ownership
  const user = await getCurrentUser();
  let isOwner = false;
  
  if (user) {
    const supabase = getSupabaseServerClient();
    const { data: restaurant } = await supabase
      .from("restaurants")
      .select("owner_id")
      .eq("id", data.restaurant.id)
      .single();
      
    isOwner = restaurant?.owner_id === user.id;
  }

  // For demo purposes, if we are on the demo page, treat the visitor as an owner so they can try the feature
  if (params.slug === "demo") {
    isOwner = true;
  }

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 pb-40 sm:px-6 lg:px-0">
      <ViewTracker restaurantId={data.restaurant.id} />
      <RestaurantHero restaurant={data.restaurant} isOwner={isOwner} />
      <MenuList 
        items={data.menuItems} 
        restaurantId={data.restaurant.id}
        showControls={showControls}
      />
    </div>
  );
}
