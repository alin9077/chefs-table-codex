import { GoogleGenerativeAI } from "@google/generative-ai";

import { getServerEnv } from "@/lib/env";
import { menuExtractionSchema, type MenuExtraction } from "@/types/menu";

// Use flash for speed/cost - gemini-2.5-flash is the fastest/cheapest option
// SDK automatically adds "models/" prefix if not present
const MODEL_NAME = "gemini-2.5-flash"; 

const systemPrompt = `
You are an expert menu digitizer. Your goal is to extract structured menu data from an image or text input.

**Extraction Rules:**
1.  **Item Boundaries**: Identify distinct dishes based on visual layout (spacing, price columns, bold text).
2.  **Categories**: Detect section headers (e.g., "Starters", "Primi Piatti", "From the Grill") and map them to the closest standard category: 'appetizer', 'main', 'dessert', 'drink', 'side', or 'other'.
3.  **Data Quality**:
    *   **Name**: Clean title case. Remove leading numbers (e.g., "1. Burger" -> "Burger") unless part of the name.
    *   **Price**: Extract numeric value. If multiple prices exist (e.g., "Glass/Bottle"), pick the first/base price.
    *   **Description**: Extract the full description. If missing, generate a concise 1-sentence description based on the name and category.
    *   **Ingredients**: Extract key ingredients if listed separately or identifiable in the description.
4.  **Grouping**: Group items strictly by their visual section.
5.  **Restaurant Analysis**:
    *   **Description**: Analyze the menu's style, cuisine, and tone. Generate a succinct, informative description (max 2 sentences) that reads as if a waiter were describing the restaurant's concept (e.g., "Modern rustic Italian featuring hand-rolled pastas and wood-fired mains.").
    *   **Specialties**: Identify 3-5 key culinary themes, techniques, or signature ingredients (e.g., "Omakase", "Wood-fired", "Local Seafood").
6.  **Output**: Return ONLY valid JSON matching the schema below. No markdown fences.

**Schema:**
{
  "items": [
    {
      "name": "Dish Name",
      "price": 14.50,
      "description": "Full description of the dish...",
      "ingredients": ["Tomato", "Basil"],
      "category": "appetizer" // One of: appetizer, main, dessert, drink, side, other
    }
  ],
  "restaurantDescription": "Modern rustic Italian...",
  "specialties": ["Hand-rolled Pasta", "Wood-fired", "Organic Wines"]
}
`.trim();

const env = getServerEnv();
const genAI = new GoogleGenerativeAI(env.GOOGLE_GEMINI_API_KEY);

export type ExtractionRequest = {
  filePart?: {
    inlineData: {
      data: string;
      mimeType: string;
    };
  };
  textPart?: string;
};

export const extractMenuWithGemini = async ({
  filePart,
  textPart,
}: ExtractionRequest): Promise<MenuExtraction> => {
  const model = genAI.getGenerativeModel({
    model: MODEL_NAME,
    generationConfig: {
      temperature: 0.2, // Low temperature for factual extraction
      topP: 0.8,
      responseMimeType: "application/json",
    },
    systemInstruction: systemPrompt,
  });

  const contentParts: any[] = [];
  
  if (textPart) {
    contentParts.push({ text: textPart });
  }
  
  if (filePart) {
    contentParts.push(filePart);
  }

  if (contentParts.length === 0) {
    throw new Error("No content provided for extraction");
  }

  try {
    const result = await model.generateContent(contentParts);
    const responseText = result.response.text();
    
    if (!responseText) {
      throw new Error("Gemini returned empty response");
    }
    
    // Sanitize and parse
    const cleanJson = responseText.replace(/```json/gi, "").replace(/```/g, "").trim();
    
    let json;
    try {
      json = JSON.parse(cleanJson);
    } catch (parseError) {
      console.error("JSON Parse Error:", parseError);
      console.error("Raw response:", responseText);
      throw new Error(`Failed to parse Gemini response as JSON: ${parseError instanceof Error ? parseError.message : String(parseError)}`);
    }
    
    // Validate with Zod
    const parsed = menuExtractionSchema.safeParse(json);

    if (!parsed.success) {
      console.error("Gemini Extraction Validation Error:", parsed.error);
      console.error("Parsed JSON:", JSON.stringify(json, null, 2));
      const issues = parsed.error.issues ?? [];
      const issueSummary =
        issues.length > 0
          ? issues.map((issue) => `${issue.path.join(".") || "(root)"}: ${issue.message}`).join(", ")
          : "Unknown schema validation error";
      throw new Error(
        `Extracted data did not match expected schema: ${issueSummary}`
      );
    }

    return parsed.data;
  } catch (error: unknown) {
    console.error("Gemini Extraction Error:", error);
    // Preserve original error message if it's already informative
    if (
      error instanceof Error &&
      (error.message.includes("Gemini") ||
        error.message.includes("JSON") ||
        error.message.includes("schema"))
    ) {
      throw error;
    }
    throw new Error(`Failed to extract menu data from AI service: ${error instanceof Error ? error.message : String(error)}`);
  }
};
