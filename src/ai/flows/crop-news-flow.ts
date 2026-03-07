
'use server';
/**
 * @fileOverview Implements an AI flow for fetching pest and disease news.
 *
 * - getNewsForCropAndRegion - A function that fetches news for a given crop and region.
 */

import {ai} from '@/ai/genkit';
import { GetNewsForCropAndRegionInputSchema, GetNewsForCropAndRegionOutputSchema, type GetNewsForCropAndRegionInput, type GetNewsForCropAndRegionOutput } from '@/app/definitions';


export async function getNewsForCropAndRegion(
  input: GetNewsForCropAndRegionInput
): Promise<GetNewsForCropAndRegionOutput> {
  return getNewsForCropAndRegionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getNewsForCropAndRegionPrompt',
  input: {schema: GetNewsForCropAndRegionInputSchema},
  output: {schema: GetNewsForCropAndRegionOutputSchema},
  prompt: `You are an agricultural news service.
  
  Generate a list of 3-4 simulated but realistic news items about pest and disease outbreaks for the crop '{{cropType}}' in the '{{region}}' area.
  
  For each news item, provide a 'headline' and a brief 'summary'.
  The news should sound current and relevant to a farmer in that region.
  
  Example:
  Headline: "Yellow Stem Borer Infestation Reported in Thanjavur Paddy Fields"
  Summary: "Local farmers in the Thanjavur delta have reported a significant increase in Yellow Stem Borer activity in the latest paddy crop, leading to concerns about yield loss. Agricultural officers advise immediate scouting and preventive measures."
  `,
});


const getNewsForCropAndRegionFlow = ai.defineFlow(
  {
    name: 'getNewsForCropAndRegionFlow',
    inputSchema: GetNewsForCropAndRegionInputSchema,
    outputSchema: GetNewsForCropAndRegionOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error("Failed to generate news from AI.");
    }
    return {
        news: output.news,
    };
  }
);
