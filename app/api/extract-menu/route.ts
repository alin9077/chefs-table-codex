import { NextResponse } from "next/server";

import { extractMenuWithGemini } from "@/lib/gemini/extract-menu";
import { normalizeMenuItems } from "@/lib/gemini/post-process";
import { getSupabaseServiceRoleClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const restaurantId = formData.get("restaurantId") as string | null;

    if (!file || !restaurantId) {
      return NextResponse.json(
        { error: "Missing file or restaurantId" },
        { status: 400 }
      );
    }

    console.info("Starting menu extraction upload", {
      restaurantId,
      fileType: file.type,
      fileSize: file.size,
    });

    // Convert file to base64 for Gemini
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64Data = buffer.toString("base64");

    // Extract menu items using Gemini
    const result = await extractMenuWithGemini({
      filePart: {
        inlineData: {
          data: base64Data,
          mimeType: file.type,
        },
      },
    });

    if (!result || !Array.isArray(result.items)) {
      console.error("Unexpected extraction payload:", result);
      throw new Error("Extraction service returned an unexpected payload");
    }

    const normalizedItems = normalizeMenuItems(result.items);

    if (normalizedItems.length === 0) {
      return NextResponse.json(
        {
          error:
            "No valid menu items with prices were detected. Try another photo or add missing prices manually.",
        },
        { status: 422 }
      );
    }

    // Insert items into database
    const supabase = getSupabaseServiceRoleClient();
    const itemsToInsert: Database["public"]["Tables"]["menu_items"]["Insert"][] =
      normalizedItems.map((item, index) => ({
        restaurant_id: restaurantId,
        name: item.name,
        description: item.description,
        price: item.price.toFixed(2),
        category: item.category,
        ingredients: item.ingredients ?? [],
        display_order: index + 1,
        // We don't have images for these items yet
        images: [],
      }));

    const menuItemsTable: keyof Database["public"]["Tables"] = "menu_items";
    const { error: insertError } = await supabase
      .from(menuItemsTable)
      .insert(itemsToInsert as never);

    if (insertError) {
      console.error("Database Insert Error:", insertError);
      return NextResponse.json(
        { error: "Failed to save menu items" },
        { status: 500 }
      );
    }

    return NextResponse.json({ 
      success: true, 
      count: itemsToInsert.length,
      restaurantDescription: result.restaurantDescription,
      specialties: result.specialties
    });

  } catch (error: any) {
    console.error("Upload/Extraction Error:", error);
    if (error instanceof Error && "details" in error) {
      console.error("Additional error details:", (error as any).details);
    }
    return NextResponse.json(
      { 
        error: error.message || "Internal Server Error",
        details: process.env.NODE_ENV === "development" ? error.stack : undefined
      },
      { status: 500 }
    );
  }
}
