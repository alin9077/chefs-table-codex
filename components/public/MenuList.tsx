"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";

import { CategoryFilter } from "@/components/public/CategoryFilter";
import { AnimatedMenuCard } from "@/components/public/AnimatedMenuCard";
import { MenuListCard } from "@/components/public/MenuListCard";
import { DishDetailSheet } from "@/components/menu/DishDetailSheet";
import { EmptyMenuState } from "@/components/menu/EmptyMenuState";
import { MenuClearButton } from "@/components/menu/MenuClearButton";
import type { MenuCategory, MenuItemEntity } from "@/types/menu";
import { CATEGORY_ORDER } from "@/lib/menu/utils";

type MenuListProps = {
  items: MenuItemEntity[];
  restaurantId?: string;
  showControls?: boolean;
};

export function MenuList({ items, restaurantId, showControls = false }: MenuListProps) {
  const [activeCategory, setActiveCategory] =
    useState<MenuCategory | "all">("all");
  const [menuItems, setMenuItems] = useState(items);
  const [selected, setSelected] = useState<MenuItemEntity | null>(null);

  useEffect(() => {
    setMenuItems(items);
  }, [items]);

  const groupedItems = useMemo(() => {
    const groups: Partial<Record<MenuCategory, MenuItemEntity[]>> = {};
    menuItems.forEach((item) => {
      if (!groups[item.category]) groups[item.category] = [];
      groups[item.category]!.push(item);
    });
    return groups;
  }, [menuItems]);

  const handleCategoryChange = (category: MenuCategory | "all") => {
    setActiveCategory(category);
    if (category === "all") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      const element = document.getElementById(`category-${category}`);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  const handlePhotoUpload = async (itemId: string, urls: string[]) => {
    if (!urls.length) return;

    const target = menuItems.find((item) => item.id === itemId);
    if (!target) return;

    const previousImages = [...(target.images ?? [])];
    const mergedImages = [...previousImages, ...urls];

    setMenuItems((prev) =>
      prev.map((item) =>
        item.id === itemId ? { ...item, images: mergedImages } : item
      )
    );
    setSelected((prev) =>
      prev?.id === itemId ? { ...prev, images: mergedImages } : prev
    );

    try {
      const response = await fetch(`/api/menu-items/${itemId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          data: {
            images: mergedImages,
          },
        }),
      });

      if (!response.ok) {
        throw new Error(
          (await response.json().catch(() => null))?.error ??
            "Unable to save photo."
        );
      }
    } catch (error) {
      console.error("Failed to save uploaded photos", error);
      setMenuItems((prev) =>
        prev.map((item) =>
          item.id === itemId ? { ...item, images: previousImages } : item
        )
      );
      setSelected((prev) =>
        prev?.id === itemId ? { ...prev, images: previousImages } : prev
      );
    }
  };

  if (menuItems.length === 0 && restaurantId && showControls) {
    return <EmptyMenuState restaurantId={restaurantId} />;
  }

  return (
    <section className="space-y-6">
      <div className="sticky top-4 z-10 -mx-4 px-4 md:static md:mx-0 md:px-0">
        <div className="flex items-center justify-between gap-4">
          <CategoryFilter
            items={menuItems}
            active={activeCategory}
            onChange={handleCategoryChange}
          />
          {showControls && restaurantId && menuItems.length > 0 && (
            <MenuClearButton restaurantId={restaurantId} />
          )}
        </div>
      </div>
      
      {menuItems.length === 0 ? (
        <div className="py-12 text-center">
          <p className="text-lg text-foreground/60">No items found.</p>
        </div>
      ) : (
        <div className="space-y-12">
          {CATEGORY_ORDER.map((category) => {
            const items = groupedItems[category];
            if (!items?.length) return null;

            return (
              <section 
                key={category} 
                id={`category-${category}`} 
                className="scroll-mt-28 space-y-4"
              >
                <h2 className="text-2xl font-bold capitalize">{category}</h2>
                <motion.div layout className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  <AnimatePresence>
                    {items.map((item, index) => (
                      <AnimatedMenuCard key={item.id} index={index}>
                        <MenuListCard
                          item={item}
                          onSelect={() => setSelected(item)}
                          onPhotoUpload={(urls) => handlePhotoUpload(item.id, urls)}
                        />
                      </AnimatedMenuCard>
                    ))}
                  </AnimatePresence>
                </motion.div>
              </section>
            );
          })}
        </div>
      )}
      
      <DishDetailSheet
        item={selected}
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        onPhotoUpload={
          selected
            ? (urls) => handlePhotoUpload(selected.id, urls)
            : undefined
        }
      />
    </section>
  );
}
