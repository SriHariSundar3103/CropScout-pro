
'use server';
/**
 * @fileOverview An AI agent for analyzing soil conditions from an image.
 *
 * - analyzeSoilCondition - A function that handles the soil analysis process.
 */

import {ai} from '@/ai/genkit';
import { SoilConditionInputSchema, SoilConditionOutputSchema, type SoilConditionInput, type SoilConditionOutput } from '@/app/definitions';


export async function analyzeSoilCondition(input: SoilConditionInput): Promise<SoilConditionOutput> {
  return soilConditionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'soilConditionPrompt',
  input: {schema: SoilConditionInputSchema},
  output: {schema: SoilConditionOutputSchema},
  prompt: `You are an expert soil scientist. You will be given a photo of a soil sample.

Your task is to analyze the image and identify the soil's condition. Provide the following:
1.  'soilType': The main classification of the soil (e.g., Sandy Loam, Clay, Black Soil, Red Soil).
2.  'texture': A descriptive term for the soil's texture (e.g., Crumbly, Gritty, Sticky, Fine-grained).
3.  'characteristics': A list of observable characteristics. For each, provide a 'characteristic' name, a brief 'description', and state if it 'isPositive' for farming. Generate at least 4-5 characteristics.

Base your analysis on visual cues from the image, such as color, particle size, and structure. Provide a realistic, but simulated, analysis.

Photo: {{media url=photoDataUri}}`,
});

const soilConditionFlow = ai.defineFlow(
  {
    name: 'soilConditionFlow',
    inputSchema: SoilConditionInputSchema,
    outputSchema: SoilConditionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
