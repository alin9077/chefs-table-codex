import Replicate from "replicate";

import { getServerEnv } from "@/lib/env";

const env = getServerEnv();

const replicate = new Replicate({
  auth: env.REPLICATE_API_TOKEN,
});

const MODEL =
  "stability-ai/stable-diffusion-xl-base-1.0:0c83d9c6c5d67cd2c551ba9f886a06682f70b8ca1dea57aeae28dfc0cc8c427a";

type GenerateImageInput = {
  name: string;
  description: string;
  mood?: string;
};

export const generateDishImages = async ({
  name,
  description,
  mood = "Airbnb listing, cinematic lighting, styled plating",
}: GenerateImageInput) => {
  const prompt = buildPrompt(name, description, mood);

  const output = (await replicate.run(MODEL, {
    input: {
      prompt,
      negative_prompt:
        "text, watermark, low resolution, duplicate dish, blurry, people",
      width: 768,
      height: 768,
      num_outputs: 2,
    },
  })) as string[];

  return output;
};

const buildPrompt = (name: string, description: string, mood: string) =>
  `Modern food photography of ${name}. ${description}. ${mood}. Shot with a 50mm lens, shallow depth of field, Material Design lighting, editorial styling.`;

