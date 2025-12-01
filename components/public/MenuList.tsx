"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";

import { CategoryFilter } from "@/components/public/CategoryFilter";
import { AnimatedMenuCard } from "@/components/public/AnimatedMenuCard";
import { MenuListCard } from "@/components/public/MenuListCard";
import { DishDetailSheet } from "@/components/menu/DishDetailSheet";
import { EmptyMenuState } from "@/components/menu/EmptyMenuState";
import { MenuClearButton } from "@/components/menu/MenuClearButton";
import type { MenuCategory, MenuItemEntity } from "@/types/menu";

type MenuListProps = {
  items: MenuItemEntity[];
  restaurantId?: string;
  showControls?: boolean;
};

export function MenuList({ items, restaurantId, showControls = false }: MenuListProps) {
  const [activeCategory, setActiveCategory] =
    useState<MenuCategory | "all">("all");
  const [selected, setSelected] = useState<MenuItemEntity | null>(null);

  const filtered = useMemo(
    () =>
      activeCategory === "all"
        ? items
        : items.filter((item) => item.category === activeCategory),
    [activeCategory, items]
  );

  if (items.length === 0 && restaurantId && showControls) {
    return <EmptyMenuState restaurantId={restaurantId} />;
  }

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <CategoryFilter
          items={items}
          active={activeCategory}
          onChange={setActiveCategory}
        />
        {showControls && restaurantId && items.length > 0 && (
          <MenuClearButton restaurantId={restaurantId} />
        )}
      </div>
      
      {items.length === 0 ? (
        <div className="py-12 text-center">
          <p className="text-lg text-foreground/60">No items found in this category.</p>
        </div>
      ) : (
        <motion.div layout className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence>
            {filtered.map((item, index) => (
              <AnimatedMenuCard key={item.id} index={index}>
                <MenuListCard item={item} onSelect={() => setSelected(item)} />
              </AnimatedMenuCard>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
      
      <DishDetailSheet
        item={selected}
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
      />
    </section>
  );
}
