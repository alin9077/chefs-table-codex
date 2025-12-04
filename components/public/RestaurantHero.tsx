"use client";

import Image from "next/image";
import { useState } from "react";
import { Pencil } from "lucide-react";

import type { PublicMenuData } from "@/lib/menu/public";
import { cn } from "@/lib/utils";
import { SpecialtiesChips } from "@/components/public/SpecialtiesChips";
import { LocationMap } from "@/components/public/LocationMap";
import { RestaurantEditorModal } from "@/components/dashboard/RestaurantEditorModal";

import Link from "next/link";
import { GoogleLoginButton } from "@/components/auth/GoogleLoginButton";

type RestaurantHeroProps = {
  restaurant: PublicMenuData["restaurant"];
  isOwner?: boolean;
};

export function RestaurantHero({ restaurant, isOwner }: RestaurantHeroProps) {
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  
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
    <>
      <div className="w-full">
        <section className="relative w-full overflow-hidden rounded-t-[40px] bg-surface-container-high shadow-elevation-2 group h-[600px]">
          {/* Background Image Layer */}
          <div className="absolute inset-0 z-0 h-full w-full">
            {restaurant.heroImageUrl ? (
              <>
                <Image
                  src={restaurant.heroImageUrl}
                  alt={restaurant.name}
                  fill
                  className="object-cover"
                  priority
                />
              </>
            ) : (
               // Fallback pattern if no image
               <div className="h-full w-full bg-[url('/file.svg')] bg-repeat opacity-5" />
            )}
          </div>
          
          {/* Auth Buttons Overlay */}
          <div className="absolute top-6 right-6 z-10">
            <Link href="/login" className="rounded-full bg-surface/80 px-4 py-2 text-sm font-semibold text-foreground shadow-elevation-2 backdrop-blur-sm transition hover:bg-surface hover:shadow-elevation-3">
              Login / Sign Up
            </Link>
          </div>
        </section>

        {/* Content Layer - Full Width Text Block Below Image */}
        <div className="w-full bg-surface-container-low/95 px-6 py-8">
          <div className="flex w-full flex-col items-center gap-6">
            <div className="space-y-2 text-center">
              <h1 className="font-display text-3xl text-foreground md:text-4xl drop-shadow-sm">
                {restaurant.name}
              </h1>
              
              <p className="mx-auto max-w-lg text-xs md:text-sm text-foreground/90 font-medium leading-relaxed">
                {restaurant.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={handleShare}
                className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground shadow-elevation-2 transition hover:scale-105 hover:shadow-elevation-3"
              >
                Share menu
              </button>
              {isOwner && (
                <button
                  type="button"
                  onClick={() => setIsEditorOpen(true)}
                  className="flex items-center gap-2 rounded-full bg-surface/90 px-5 py-2 text-sm font-medium text-foreground shadow-sm backdrop-blur-md transition hover:bg-surface"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
              )}
            </div>

            <div className="flex w-full flex-col items-center gap-6">
              <SpecialtiesChips specialties={restaurant.specialties ?? []} />
               <div className="w-full max-w-md overflow-hidden rounded-2xl shadow-md hover:shadow-lg transition bg-surface/50 backdrop-blur-sm p-1">
                  <LocationMap location={restaurant.location} />
               </div>
            </div>
          </div>
        </div>
      </div>

      {isOwner && (
        <RestaurantEditorModal
          isOpen={isEditorOpen}
          onClose={() => setIsEditorOpen(false)}
          currentImage={restaurant.heroImageUrl ?? undefined}
          restaurantId={restaurant.id}
          location={restaurant.location}
        />
      )}
    </>
  );
}
