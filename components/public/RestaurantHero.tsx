"use client";

import Image from "next/image";

import type { PublicMenuData } from "@/lib/menu/public";
import { cn } from "@/lib/utils";
import { SpecialtiesChips } from "@/components/public/SpecialtiesChips";
import { LocationMap } from "@/components/public/LocationMap";

type RestaurantHeroProps = {
  restaurant: PublicMenuData["restaurant"];
};

export function RestaurantHero({ restaurant }: RestaurantHeroProps) {
  const shareLink =
    typeof window !== "undefined"
      ? window.location.href
      : `https://chefs-table.app/r/${restaurant.slug}`;

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({
        title: restaurant.name,
        url: shareLink,
      });
    } else {
      await navigator.clipboard.writeText(shareLink);
      // eslint-disable-next-line no-alert
      alert("Link copied!");
    }
  };

  return (
    <section className="space-y-6 rounded-[40px] bg-surface-container-high px-6 py-8 shadow-elevation-2 lg:flex lg:gap-8">
      <div className="flex-1 space-y-4">
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-[0.4em] text-foreground/60">
            Chef&apos;s Table
          </p>
          <h1 className="font-display text-4xl text-foreground">
            {restaurant.name}
          </h1>
          <p className="text-base text-foreground/70">
            {restaurant.description}
          </p>
          <p className="text-xs text-foreground/50">
            {restaurant.viewCount.toLocaleString()} tastings
          </p>
        </div>
        {restaurant.originStory && (
          <p className="rounded-3xl bg-surface-container px-4 py-3 text-sm text-foreground/80">
            {restaurant.originStory}
          </p>
        )}
        <button
          type="button"
          onClick={handleShare}
          className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-elevation-2"
        >
          Share menu
        </button>
        <SpecialtiesChips specialties={restaurant.specialties ?? []} />
        <LocationMap location={restaurant.location} />
      </div>
      {restaurant.heroImageUrl && (
        <div className={cn("mt-6 lg:mt-0 lg:w-[420px]")}>
          <Image
            src={restaurant.heroImageUrl}
            alt={restaurant.name}
            width={600}
            height={800}
            className="h-full w-full rounded-[32px] object-cover"
            priority
          />
        </div>
      )}
    </section>
  );
}

