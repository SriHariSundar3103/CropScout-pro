
'use server';
/**
 * @fileOverview Implements an AI flow for suggesting crops based on soil type.
 *
 * - suggestCropsBySoil - A function that suggests crops for a given soil type.
 */

import {ai} from '@/ai/genkit';
import { CropSuggestionBySoilInputSchema, CropSuggestionBySoilOutputSchema, type CropSuggestionBySoilInput, type CropSuggestionBySoilOutput } from '@/app/definitions';


export async function suggestCropsBySoil(
  input: CropSuggestionBySoilInput
): Promise<CropSuggestionBySoilOutput> {
  return suggestCropsBySoilFlow(input);
}

const prompt = ai.definePrompt({
  name: 'cropSuggestionBySoilPrompt',
  input: {schema: CropSuggestionBySoilInputSchema},
  output: {schema: CropSuggestionBySoilOutputSchema},
  prompt: `You are an agricultural expert in India.
  
  A user has provided the following soil type: '{{soilType}}'.
  
  Please provide a list of suitable crops for this soil type. For each crop, suggest the 'bestMonthToPlant' and a brief 'reason' explaining its suitability.
  
  Provide a list of at least 5-7 suggestions. The information should be realistic for an Indian farming context.
  `,
});


const suggestCropsBySoilFlow = ai.defineFlow(
  {
    name: 'suggestCropsBySoilFlow',
    inputSchema: CropSuggestionBySoilInputSchema,
    outputSchema: CropSuggestionBySoilOutputSchema,
  },
  async ({ soilType }) => {
    const {output} = await prompt({ soilType });
    if (!output) {
      throw new Error("Failed to generate crop suggestions from AI.");
    }
    return {
        suggestions: output.suggestions,
    };
  }
);
