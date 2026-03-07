
'use server';
/**
 * @fileOverview Implements an AI flow for suggesting mixed crops.
 *
 * - suggestMixedCrops - A function that suggests compatible crops for intercropping.
 */

import {ai} from '@/ai/genkit';
import { MixedCropSuggestionInputSchema, MixedCropSuggestionOutputSchema, type MixedCropSuggestionInput, type MixedCropSuggestionOutput } from '@/app/definitions';


export async function suggestMixedCrops(
  input: MixedCropSuggestionInput
): Promise<MixedCropSuggestionOutput> {
  return suggestMixedCropsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'mixedCropSuggestionPrompt',
  input: {schema: MixedCropSuggestionInputSchema},
  output: {schema: MixedCropSuggestionOutputSchema},
  prompt: `You are an advanced agricultural AI research agent. Your capabilities are equivalent to searching the entire web, academic databases, and agricultural reports to find optimal mixed cropping strategies.

  A farmer in {{district}}, {{state}}, India, is planting {{primaryCrop}} and wants to find the most beneficial companion crops.

  Your task is to:
  1.  Internally research and identify a list of potential companion crops suitable for the primary crop and location.
  2.  For each potential combination, perform a deep cost-benefit analysis.
  3.  From your research, select the **top 2-3 combinations** that offer the highest overall benefit.
  4.  For each of these top suggestions, provide the following detailed output:
    - 'companionCrop': The name of the suggested crop.
    - 'reasoning': A very detailed explanation of the synergistic benefits (e.g., nutrient fixation, pest deterrence, improved soil structure, weed suppression, resource utilization). Be specific.
    - 'analysis': A comprehensive cost-benefit analysis with realistic, data-driven (but simulated) values:
        - 'yieldIncreasePercentage': An estimated percentage increase in the primary crop's yield, backed by your reasoning.
        - 'costIncreasePercentage': An estimated percentage increase in overall cultivation costs.
        - 'pestReductionBenefit': A score from 0 to 10 for pest reduction.
        - 'soilHealthBenefit': A score from 0 to 10 for soil health improvement.
        - 'summary': A final verdict summarizing the net benefit and why this combination is a top recommendation.

  Your response must be highly accurate, practical, and tailored to the Indian context. Examples include 'Rice with Azolla' or 'Sugarcane with Coriander'.
  `,
});


const suggestMixedCropsFlow = ai.defineFlow(
  {
    name: 'suggestMixedCropsFlow',
    inputSchema: MixedCropSuggestionInputSchema,
    outputSchema: MixedCropSuggestionOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error("Failed to generate mixed crop suggestions from AI.");
    }
    return output;
  }
);
