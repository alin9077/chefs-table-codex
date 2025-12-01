"use client";

import type { MenuCategory, MenuItemEntity } from "@/types/menu";
import { cn } from "@/lib/utils";

type CategoryFilterProps = {
  items: MenuItemEntity[];
  active: MenuCategory | "all";
  onChange: (value: MenuCategory | "all") => void;
};

const categories: (MenuCategory | "all")[] = [
  "all",
  "appetizer",
  "main",
  "dessert",
  "drink",
  "side",
  "other",
];

export function CategoryFilter({
  items,
  active,
  onChange,
}: CategoryFilterProps) {
  const counts = items.reduce<Record<MenuCategory | "all", number>>(
    (acc, item) => {
      acc.all += 1;
      acc[item.category] = (acc[item.category] ?? 0) + 1;
      return acc;
    },
    {
      all: 0,
      appetizer: 0,
      main: 0,
      dessert: 0,
      drink: 0,
      side: 0,
      other: 0,
    }
  );

  return (
    <div className="sticky top-4 z-10 flex flex-wrap gap-2 rounded-full bg-surface-container/80 p-2 backdrop-blur">
      {categories.map((category) => (
        <button
          key={category}
          type="button"
          onClick={() => onChange(category)}
          className={cn(
            "rounded-full px-4 py-2 text-xs font-semibold transition",
            active === category
              ? "bg-primary text-primary-foreground"
              : "bg-surface-container-high text-foreground/70"
          )}
        >
          {category} ({counts[category]})
        </button>
      ))}
    </div>
  );
}

