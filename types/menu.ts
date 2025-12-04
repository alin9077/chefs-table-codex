import { z } from "zod";

export const menuCategoryEnum = z.enum([
  "appetizer",
  "main",
  "dessert",
  "drink",
  "side",
  "other",
]);

export const menuItemSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  price: z.number().nonnegative(),
  ingredients: z.array(z.string().min(1)).default([]),
  category: menuCategoryEnum.default("other"),
  story: z.string().optional(),
});

export const extractedMenuItemSchema = menuItemSchema.extend({
  price: z.number().nonnegative().nullable().optional(),
});

export const menuExtractionSchema = z.object({
  items: z.array(extractedMenuItemSchema),
  restaurantDescription: z.string().optional(),
  specialties: z.array(z.string()).optional(),
});

export type MenuItem = z.infer<typeof menuItemSchema>;
export type ExtractedMenuItem = z.infer<typeof extractedMenuItemSchema>;
export type MenuExtraction = z.infer<typeof menuExtractionSchema>;
export type MenuCategory = z.infer<typeof menuCategoryEnum>;

export type MenuItemEntity = MenuItem & {
  id: string;
  restaurantId: string;
  displayOrder: number;
  isFeatured: boolean;
  story?: string | null;
  images: string[];
};

