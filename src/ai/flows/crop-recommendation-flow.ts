
'use server';
/**
 * @fileOverview Implements an AI flow for recommending crops based on location.
 *
 * - recommendCropsByLocation - A function that suggests crops for a given state and district.
 */

import {ai} from '@/ai/genkit';
import { CropRecommendationInputSchema, CropRecommendationOutputSchema, type CropRecommendationInput, type CropRecommendationOutput } from '@/app/definitions';


export async function recommendCropsByLocation(
  input: CropRecommendationInput
): Promise<CropRecommendationOutput> {
  return recommendCropsByLocationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'cropRecommendationPrompt',
  input: {schema: CropRecommendationInputSchema},
  output: {schema: CropRecommendationOutputSchema},
  prompt: `You are an expert agricultural scientist in India.
  
  A user has provided a location:
  - State: {{state}}
  - District: {{district}}
  
  Please provide a list of the top 5 most suitable crops for this location. For each crop, provide the following:
  1. 'cropName': The name of the crop.
  2. 'sowingSeason': The ideal time to plant the crop in that region (e.g., "Kharif season (June-July)").
  3. 'reasoning': A detailed but concise explanation for why the crop is suitable, mentioning soil type, climate, water requirements, and economic viability for that specific district.
  
  Generate realistic and actionable advice for a farmer in that region.
  `,
});


const recommendCropsByLocationFlow = ai.defineFlow(
  {
    name: 'recommendCropsByLocationFlow',
    inputSchema: CropRecommendationInputSchema,
    outputSchema: CropRecommendationOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error("Failed to generate crop recommendations from AI.");
    }
    return {
        recommendations: output.recommendations,
    };
  }
);
