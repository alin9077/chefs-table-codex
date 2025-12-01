import {
  menuCategoryEnum,
  menuItemSchema,
  type ExtractedMenuItem,
  type MenuCategory,
  type MenuItem,
} from "@/types/menu";

type RawMenuItemInput = (Partial<MenuItem> & {
  price?: number | null;
}) | ExtractedMenuItem;

const categoryKeywords: Record<MenuCategory, RegExp[]> = {
  appetizer: [
    /appetizer/i,
    /starter/i,
    /small plates?/i,
    /snacks?/i,
  ],
  main: [/entree/i, /main/i, /signature/i, /chef'?s special/i],
  dessert: [/dessert/i, /sweet/i, /tart/i, /cake/i, /ice cream/i],
  drink: [/cocktail/i, /wine/i, /drink/i, /beverage/i, /coffee/i, /tea/i],
  side: [/side/i, /accompaniment/i, /addition/i, /extra/i],
  other: [],
};

const sectionCategoryMap: Record<string, MenuCategory> = {
  appetizers: "appetizer",
  starters: "appetizer",
  mains: "main",
  entrees: "main",
  desserts: "dessert",
  sweets: "dessert",
  cocktails: "drink",
  beverages: "drink",
  drinks: "drink",
  sides: "side",
};

export const normalizeMenuItems = (
  rawItems: RawMenuItemInput[],
  sectionHints: string[] = []
): MenuItem[] => {
  const unique = new Map<string, MenuItem>();

  rawItems.forEach((item) => {
    if (!item.name || !item.description || item.price == null) {
      return;
    }

    const normalized = menuItemSchema.safeParse({
      ...item,
      name: formatName(item.name),
      description: sanitizeText(item.description),
      price: coercePrice(item.price),
      category: resolveCategory(item, sectionHints),
      ingredients: Array.isArray(item.ingredients)
        ? item.ingredients.map((ingredient) => sanitizeText(ingredient))
        : [],
      story: item.story ? sanitizeText(item.story) : undefined,
    });

    if (!normalized.success) {
      return;
    }

    const key = `${normalized.data.name.toLowerCase()}|${normalized.data.description.toLowerCase()}`;
    if (!unique.has(key)) {
      unique.set(key, normalized.data);
    }
  });

  return Array.from(unique.values());
};

const formatName = (value: string) =>
  value
    .trim()
    .replace(/\s+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

const sanitizeText = (value: string) => value.trim().replace(/\s+/g, " ");

const coercePrice = (value: unknown) => {
  if (typeof value === "number") {
    return Number(value.toFixed(2));
  }

  if (typeof value === "string") {
    const numeric = value.replace(/[^0-9.,-]/g, "").replace(",", ".");
    const parsed = Number.parseFloat(numeric);
    if (!Number.isNaN(parsed)) {
      return Number(parsed.toFixed(2));
    }
  }

  return 0;
};

const resolveCategory = (
  item: Partial<MenuItem>,
  sectionHints: string[]
): MenuCategory => {
  if (item.category && menuCategoryEnum.safeParse(item.category).success) {
    return item.category as MenuCategory;
  }

  const fromSection = inferFromSection(sectionHints);
  if (fromSection) return fromSection;

  return inferFromKeywords(item) ?? "other";
};

const inferFromSection = (sections: string[]): MenuCategory | null => {
  for (const section of sections) {
    const normalized = section.trim().toLowerCase();
    if (sectionCategoryMap[normalized]) {
      return sectionCategoryMap[normalized];
    }
  }
  return null;
};

const inferFromKeywords = (item: Partial<MenuItem>): MenuCategory | null => {
  const haystack = `${item.name ?? ""} ${item.description ?? ""}`.toLowerCase();

  for (const [category, patterns] of Object.entries(categoryKeywords) as [
    MenuCategory,
    RegExp[],
  ][]) {
    if (patterns.some((pattern) => pattern.test(haystack))) {
      return category;
    }
  }

  return null;
};

