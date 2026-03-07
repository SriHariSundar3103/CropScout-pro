
'use server';
/**
 * @fileOverview Implements an AI flow for generating a general crop cultivation timeline.
 *
 * - generateCropTimeline - A function that creates a schedule of cultivation stages.
 */

import {ai} from '@/ai/genkit';
import { GenerateCropTimelineInputSchema, GenerateCropTimelineOutputSchema, type GenerateCropTimelineInput, type GenerateCropTimelineOutput } from '@/app/definitions';


export async function generateCropTimeline(
  input: GenerateCropTimelineInput
): Promise<GenerateCropTimelineOutput> {
  return generateCropTimelineFlow(input);
}

const prompt = ai.definePrompt({
  name: 'cropTimelinePrompt',
  input: {schema: GenerateCropTimelineInputSchema},
  output: {schema: GenerateCropTimelineOutputSchema},
  prompt: `You are an expert agronomist. Create a general cultivation timeline for '{{cropName}}' in India.

  Provide a list of key 'timeline' stages. For each stage, provide:
  1. A 'stage' name (e.g., 'Land Preparation', 'Sowing', 'Vegetative Growth', 'Flowering', 'Harvesting').
  2. A 'description' of the typical activities and care needed during that stage.
  3. A 'growthPercentage' representing the estimated completion of the crop's growth cycle at the end of that stage (e.g., Sowing might be 5%, Vegetative Growth 40%, Harvest 100%).

  Generate at least 5-7 major stages covering the crop's lifecycle from preparation to harvest.

  Provide realistic, but simulated, information for a typical Indian farming scenario for the given crop.
  `,
});


const generateCropTimelineFlow = ai.defineFlow(
  {
    name: 'generateCropTimelineFlow',
    inputSchema: GenerateCropTimelineInputSchema,
    outputSchema: GenerateCropTimelineOutputSchema,
  },
  async ({ cropName }) => {
    const {output} = await prompt({ cropName });
    if (!output) {
      throw new Error("Failed to generate timeline from AI.");
    }

    return {
        timeline: output.timeline,
    };
  }
);
