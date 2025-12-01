
import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";
import path from "path";

// Load environment variables from .env.local
config({ path: path.resolve(process.cwd(), ".env.local") });

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local"
  );
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

const DEMO_USER_EMAIL = "demo@chefs-table.app";
const DEMO_USER_PASSWORD = "demo-password-123";

async function main() {
  console.log("🌱 Starting demo data seeding...");

  // 1. Create or Get Demo User
  let userId: string;
  const { data: users, error: listError } = await supabase.auth.admin.listUsers();
  
  if (listError) {
      console.error("Error listing users:", listError.message);
      process.exit(1);
  }

  const existingUser = users.users.find((u) => u.email === DEMO_USER_EMAIL);

  if (existingUser) {
    console.log(`✅ Demo user found: ${existingUser.id}`);
    userId = existingUser.id;
  } else {
    console.log("Creating demo user...");
    const { data: newUser, error: createError } =
      await supabase.auth.admin.createUser({
        email: DEMO_USER_EMAIL,
        password: DEMO_USER_PASSWORD,
        email_confirm: true,
        user_metadata: {
          full_name: "Demo Chef",
        },
      });

    if (createError || !newUser.user) {
      console.error("Failed to create demo user:", createError?.message);
      process.exit(1);
    }
    console.log(`✅ Created demo user: ${newUser.user.id}`);
    userId = newUser.user.id;
  }

  // 2. Insert Demo Restaurant
  console.log("Inserting demo restaurant...");
  const restaurant = {
    owner_id: userId,
    name: "The Culinary Atelier",
    slug: "demo",
    description:
      "A celebration of seasonal ingredients and modern techniques, inspired by the French countryside.",
    origin_story:
      "Founded in 2024 by Chef Austin, The Culinary Atelier brings a farm-to-table philosophy to the heart of the digital world. Each dish tells a story of tradition meeting innovation.",
    specialties: ["Seasonal Tasting", "Natural Wines", "Artisan Bread"],
    location: {
      address: "123 Innovation Blvd",
      city: "San Francisco",
      state: "CA",
    },
    hero_image_url:
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=2070&auto=format&fit=crop",
    logo_url: null,
    view_count: 1205,
  };

  const { data: restData, error: restError } = await supabase
    .from("restaurants")
    .upsert(restaurant, { onConflict: "slug" })
    .select()
    .single();

  if (restError) {
    console.error("Failed to upsert restaurant:", restError.message);
    process.exit(1);
  }

  const restaurantId = restData.id;
  console.log(`✅ Upserted restaurant: ${restaurantId}`);

  // 3. Insert Menu Items
  console.log("Inserting menu items...");
  
  // Clear existing items for this restaurant to avoid duplicates/stale data
  const { error: deleteError } = await supabase
    .from("menu_items")
    .delete()
    .eq("restaurant_id", restaurantId);

  if (deleteError) {
      console.warn("Warning: Failed to clear existing menu items:", deleteError.message);
  }

  const menuItems = [
    {
      restaurant_id: restaurantId,
      name: "Heirloom Tomato Tart",
      description: "Puff pastry, ricotta, basil pesto, balsamic glaze.",
      price: 18.0,
      category: "appetizer",
      ingredients: ["Tomato", "Basil", "Ricotta", "Balsamic"],
      images: [
        "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=1981&auto=format&fit=crop",
      ],
      is_featured: true,
      display_order: 1,
    },
    {
      restaurant_id: restaurantId,
      name: "Pan-Seared Scallops",
      description: "Cauliflower purée, brown butter caper sauce, crispy sage.",
      price: 26.0,
      category: "appetizer",
      ingredients: ["Scallops", "Cauliflower", "Butter", "Sage"],
      images: [
        "https://images.unsplash.com/photo-1599084993091-1cb5c0721cc6?q=80&w=1970&auto=format&fit=crop",
      ],
      is_featured: false,
      display_order: 2,
    },
    {
      restaurant_id: restaurantId,
      name: "Herb-Crusted Rack of Lamb",
      description:
        "Served with roasted root vegetables and a red wine reduction.",
      price: 42.0,
      category: "main",
      ingredients: ["Lamb", "Rosemary", "Carrots", "Red Wine"],
      images: [
        "https://images.unsplash.com/photo-1603360946369-dc9bb6f54262?q=80&w=2070&auto=format&fit=crop",
      ],
      is_featured: true,
      display_order: 3,
    },
    {
      restaurant_id: restaurantId,
      name: "Wild Mushroom Risotto",
      description: "Arborio rice, porcini mushrooms, parmesan crisp, truffle oil.",
      price: 34.0,
      category: "main",
      ingredients: ["Rice", "Mushrooms", "Parmesan", "Truffle"],
      images: [
        "https://images.unsplash.com/photo-1476124369491-e7addf5db371?q=80&w=2070&auto=format&fit=crop",
      ],
      is_featured: false,
      display_order: 4,
    },
    {
      restaurant_id: restaurantId,
      name: "Dark Chocolate Fondant",
      description: "Molten center, raspberry coulis, vanilla bean ice cream.",
      price: 16.0,
      category: "dessert",
      ingredients: ["Chocolate", "Raspberry", "Vanilla", "Cream"],
      images: [
        "https://images.unsplash.com/photo-1617305855609-026859b3636f?q=80&w=2070&auto=format&fit=crop",
      ],
      is_featured: true,
      display_order: 5,
    },
    {
      restaurant_id: restaurantId,
      name: "Lemon Basil Martini",
      description: "Vodka, fresh lemon juice, basil syrup, sugar rim.",
      price: 14.0,
      category: "drink",
      ingredients: ["Vodka", "Lemon", "Basil", "Sugar"],
      images: [
        "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?q=80&w=2070&auto=format&fit=crop",
      ],
      is_featured: false,
      display_order: 6,
    },
  ];

  const { error: menuError } = await supabase
    .from("menu_items")
    .insert(menuItems);

  if (menuError) {
    console.error("Failed to insert menu items:", menuError.message);
    process.exit(1);
  }

  console.log(`✅ Inserted ${menuItems.length} menu items.`);
  console.log("🎉 Seeding completed successfully!");
}

main().catch((err) => {
  console.error("Unexpected error:", err);
  process.exit(1);
});

