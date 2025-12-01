import type { MenuItemEntity } from "@/types/menu";
import type { Database } from "@/types/database";

type MenuItemRow = Database["public"]["Tables"]["menu_items"]["Row"];

export const mapMenuItemRow = (row: MenuItemRow): MenuItemEntity => ({
  id: row.id,
  restaurantId: row.restaurant_id,
  name: row.name,
  description: row.description,
  price: Number(row.price),
  ingredients: row.ingredients ?? [],
  category: (row.category as MenuItemEntity["category"]) ?? "other",
  story: row.story ?? undefined,
  images: row.images ?? [],
  isFeatured: row.is_featured,
  displayOrder: row.display_order,
});

