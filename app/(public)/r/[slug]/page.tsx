import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { MenuList } from "@/components/public/MenuList";
import { RestaurantHero } from "@/components/public/RestaurantHero";
import { ViewTracker } from "@/components/public/ViewTracker";
import { getPublicMenuBySlug } from "@/lib/menu/public";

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

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6 lg:px-0">
      <ViewTracker restaurantId={data.restaurant.id} />
      <RestaurantHero restaurant={data.restaurant} />
      <MenuList 
        items={data.menuItems} 
        restaurantId={data.restaurant.id}
        showControls={showControls}
      />
    </div>
  );
}
