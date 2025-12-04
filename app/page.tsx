import type { Metadata } from "next";

import { OnboardingWizard } from "@/components/dashboard/OnboardingWizard";
import { MenuList } from "@/components/public/MenuList";
import { RestaurantHero } from "@/components/public/RestaurantHero";
import { ViewTracker } from "@/components/public/ViewTracker";
import { getPublicMenuBySlug } from "@/lib/menu/public";
import { getCurrentUser } from "@/lib/auth";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export async function generateMetadata(): Promise<Metadata> {
  // Use "demo" as the default slug
  const data = await getPublicMenuBySlug("demo");
  if (!data) {
    return {
      title: "Chef's Table | AI-native restaurant menus",
      description: "Transform static PDFs into immersive, shoppable restaurant experiences.",
    };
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

export default async function Home() {
  // Fetch demo data directly
  const data = await getPublicMenuBySlug("demo");
  
  // If demo data is missing, we should handle it gracefully, possibly with a fallback or empty state
  // But for now, we assume seed data exists or this might 404/error in development if not seeded.
  if (!data) {
    return (
        <div className="flex min-h-screen items-center justify-center p-8 text-center">
            <div className="max-w-md space-y-4">
                <h1 className="font-display text-2xl font-bold">Demo Menu Not Found</h1>
                <p className="text-foreground/70">
                    Please ensure the database is seeded with the 'demo' restaurant.
                </p>
            </div>
        </div>
    );
  }

  // Check ownership (standard logic, though strictly speaking for landing/demo it might be "guest" mode)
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

  // Treat visitor as owner for demo interactions on the landing page
  isOwner = true;

  const hasItems = data.menuItems.length > 0;

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 pb-40 sm:px-6 lg:px-0">
      <ViewTracker restaurantId={data.restaurant.id} />
      {/* TODO: Add Auth buttons to Hero section (via passed prop or modified component) */}
      <RestaurantHero restaurant={data.restaurant} isOwner={isOwner} />
      
      <div className="mx-auto max-w-4xl">
        <OnboardingWizard hasItems={hasItems} />
      </div>
      
      {hasItems && (
        <MenuList 
          items={data.menuItems} 
          restaurantId={data.restaurant.id}
          showControls={true} 
        />
      )}
    </div>
  );
}
