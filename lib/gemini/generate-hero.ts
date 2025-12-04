import { getServerEnv } from "@/lib/env";

const MODEL_ID = "gemini-3-pro-image-preview";

type GenerateHeroInput = {
  buildingType: string;
  facade: string;
  configuration: string;
  surroundings: string;
  style?: string;
  location?: any;
};

export const generateHeroImage = async ({
  buildingType,
  facade,
  configuration,
  surroundings,
  style = "Watercolour",
  location,
}: GenerateHeroInput): Promise<string[]> => {
  const env = getServerEnv();
  const apiKey = env.GOOGLE_GEMINI_API_KEY;

  if (!apiKey) {
    console.error("Missing GOOGLE_GEMINI_API_KEY");
    throw new Error("Missing GOOGLE_GEMINI_API_KEY");
  }

  const prompt = buildPrompt({ buildingType, facade, configuration, surroundings, style, location });

  console.log(`[Gemini] Requesting image generation with model ${MODEL_ID}`);
  console.log(`[Gemini] Prompt: ${prompt}`);

  const predictUrl = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_ID}:predict?key=${apiKey}`;
  
  try {
    const response = await fetch(predictUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        instances: [
          {
            prompt: prompt,
          },
        ],
        parameters: {
          sampleCount: 1,
          aspectRatio: "16:9",
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.warn(`[Gemini] :predict endpoint failed: ${response.status} ${response.statusText}`);
      console.warn(`[Gemini] Error details: ${errorText}`);
      console.log("[Gemini] Attempting fallback to :generateContent");
      return generateWithGenerateContent(apiKey, prompt);
    }

    const data = await response.json();
    
    if (data.predictions?.[0]?.bytesBase64Encoded) {
      console.log("[Gemini] Successfully generated image via :predict");
      return [`data:image/png;base64,${data.predictions[0].bytesBase64Encoded}`];
    }

    console.error("[Gemini] :predict succeeded but returned unexpected format:", JSON.stringify(data, null, 2));
    throw new Error("Failed to parse Gemini image response");

  } catch (error) {
    console.error("[Gemini] Error in generateHeroImage:", error);
    throw error;
  }
};

const generateWithGenerateContent = async (apiKey: string, prompt: string): Promise<string[]> => {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_ID}:generateContent?key=${apiKey}`;
    
    const response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
            })
        }
    );

    if (!response.ok) {
        const err = await response.text();
        console.error(`[Gemini] :generateContent failed: ${response.status} ${response.statusText}`);
        console.error(`[Gemini] Error details: ${err}`);
        throw new Error(`Gemini API Error: ${response.status} ${response.statusText} - ${err}`);
    }

    const data = await response.json();
    
    // Look for image in candidates
    const parts = data.candidates?.[0]?.content?.parts || [];
    const imagePart = parts.find((p: any) => p.inlineData && p.inlineData.mimeType.startsWith("image/"));

    if (imagePart) {
        console.log("[Gemini] Successfully generated image via :generateContent");
        return [`data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`];
    }
    
    console.error("[Gemini] No image found in :generateContent response:", JSON.stringify(data, null, 2));
    throw new Error("No image found in Gemini response");
}


const buildPrompt = ({
  buildingType,
  facade,
  configuration,
  surroundings,
  style = "Watercolour",
  location,
}: GenerateHeroInput) => {
  // Extract City/Location
  let cityName = "THE CITY";
  if (typeof location === "string" && location.trim().length > 0) {
    cityName = location.split(",")[0].trim().toUpperCase();
  } else if (typeof location === "object" && location?.city) {
    cityName = location.city.trim().toUpperCase();
  }

  // Infer Weather/Temp/Date based on Surroundings
  const weatherMap: Record<string, { condition: string }> = {
    City: { condition: "Overcast clouds" },
    Beach: { condition: "Sunny" },
    Nature: { condition: "Partly cloudy" },
    Forest: { condition: "Misty" },
    Mountains: { condition: "Snowy" },
    Village: { condition: "Pleasant" },
    Riverside: { condition: "Breezy" },
    Park: { condition: "Clear sky" },
  };

  const weather = weatherMap[surroundings] || weatherMap.City;

  // Stylistic modifiers based on user selection
  let styleModifier = "";
  switch (style) {
    case "Ink Pen":
      styleModifier = "Style: Minimalist architectural ink sketch textures, black ink lines on white paper, clean and technical but artistic.";
      break;
    case "Clay":
      styleModifier = "Style: Stop-motion claymation textures, plasticine materials, rounded edges, soft tactile feel, miniature model aesthetic.";
      break;
    case "Paper":
      styleModifier = "Style: Layered paper cut textures, craft paper materials, subtle drop shadows for depth, clean cuts, diorama aesthetic.";
      break;
    case "Realistic Miniature":
      styleModifier = "Style: Tilt-shift photography, highly detailed realistic textures, macro lens depth of field, soft natural lighting, 'little world' diorama aesthetic. Ultra-realistic materials.";
      break;
    case "Watercolour":
    default:
      styleModifier = "Style: Soft watercolor textures, woodblock print influence, gentle gradients, hand-painted feel, artistic and expressive.";
      break;
  }

  return `Present a clear, 45° top-down isometric miniature 3D cartoon scene of ${cityName}, featuring its most iconic landmarks and architectural elements.
  
  Central Focus: A detailed, CLOSE-UP miniature representation of a ${buildingType} restaurant with ${facade} textures and ${configuration} elements. Make the restaurant fill a significant portion of the center frame, showing intimate details like tables, windows, and signage.
  Surroundings: Integrate features of a ${surroundings} environment immediately around the restaurant (e.g., sidewalk, specific trees, neighboring wall) to charm the neighborhood, but keep the focus tight on the restaurant "island".
  Atmosphere: Use soft, refined textures with realistic PBR materials and gentle, lifelike lighting and shadows. Integrate the current weather condition (${weather.condition}) directly into the environment to create an immersive atmospheric mood.
  
  ${styleModifier}
  
  Composition: 
  1. Use a clean, minimalistic composition with a soft, solid-colored background.
  2. FULL FRAME: Use the entire 16:9 canvas.
  3. VERTICAL PLACEMENT: Position the main restaurant model slightly HIGHER in the frame.
  4. BOTTOM EMPHASIS: The bottom 25-30% of the image should be treated as "ground" or "pavement" with less critical detail, as it will be covered by a UI overlay. Do not put key architectural features in the very bottom strip.
  
  Negative prompt: text, writing, letters, words, watermark, typography, signature, label, blurry, grainy, noisy, messy, cluttered, dark, scary, distorted.`;
};
