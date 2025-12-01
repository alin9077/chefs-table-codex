"use client";

import type { MenuCategory, MenuItemEntity } from "@/types/menu";
import { cn } from "@/lib/utils";

const categoryOptions: (MenuCategory | "all")[] = [
  "all",
  "appetizer",
  "main",
  "dessert",
  "drink",
  "side",
  "other",
];

type CategoryManagerProps = {
  items: MenuItemEntity[];
  active: MenuCategory | "all";
  onChange: (value: MenuCategory | "all") => void;
};

export function CategoryManager({
  items,
  active,
  onChange,
}: CategoryManagerProps) {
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
    <div className="flex flex-wrap gap-3">
      {categoryOptions.map((category) => (
        <button
          key={category}
          type="button"
          onClick={() => onChange(category)}
          className={cn(
            "rounded-full border px-4 py-2 text-sm font-semibold transition",
            active === category
              ? "border-primary bg-primary/10 text-primary"
              : "border-outline/40 text-foreground/70 hover:border-primary/30"
          )}
        >
          {category} · {counts[category]}
        </button>
      ))}
    </div>
  );
}

