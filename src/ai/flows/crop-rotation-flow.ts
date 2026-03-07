
'use server';
/**
 * @fileOverview Implements an AI flow for generating crop rotation plans.
 *
 * - generateCropRotationPlan - A function that creates crop rotation plans.
 */

import {ai} from '@/ai/genkit';
import { CropRotationInputSchema, CropRotationOutputSchema, type CropRotationInput, type CropRotationOutput } from '@/app/definitions';


export async function generateCropRotationPlan(
  input: CropRotationInput
): Promise<CropRotationOutput> {
  return generateCropRotationPlanFlow(input);
}

const prompt = ai.definePrompt({
  name: 'cropRotationPrompt',
  input: {schema: CropRotationInputSchema},
  output: {schema: CropRotationOutputSchema},
  prompt: `You are an expert agronomist specializing in crop rotation for Indian climates.

  A farmer wants crop rotation plans based on the following:
  - Primary Crop: '{{cropName}}'
  - Soil Type: '{{soilName}}'

  Please generate 2-3 distinct 'plans'. For each plan, provide:
  1.  'planName': A descriptive name for the strategy (e.g., "Pest-Control Rotation", "Soil-Fertility-Booster").
  2.  'strategy': A brief explanation of why this rotation is beneficial.
  3.  'cropSequence': A sequence of 3-4 crops. For each crop in the sequence, provide:
      - 'crop': The name of the crop.
      - 'duration': The time in months the crop will occupy the field.
  
  Ensure the rotation plans are logical for the soil type and that they complement the primary crop. For example, include legumes to fix nitrogen if the soil or primary crop would benefit.
  `,
});


const generateCropRotationPlanFlow = ai.defineFlow(
  {
    name: 'generateCropRotationPlanFlow',
    inputSchema: CropRotationInputSchema,
    outputSchema: CropRotationOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error("Failed to generate crop rotation plans from AI.");
    }
    return output;
  }
);
