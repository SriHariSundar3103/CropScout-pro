'use server';
/**
 * @fileOverview Implements an AI flow for crop price analysis.
 *
 * - getCropPriceAnalysis - A function that fetches current and historical price data for a crop.
 */

import {ai} from '@/ai/genkit';
import { CropPriceAnalysisInputSchema, CropPriceAnalysisOutputSchema, type CropPriceAnalysisInput, type CropPriceAnalysisOutput } from '@/app/definitions';


export async function getCropPriceAnalysis(
  input: CropPriceAnalysisInput
): Promise<CropPriceAnalysisOutput> {
  return getCropPriceAnalysisFlow(input);
}

const prompt = ai.definePrompt({
  name: 'cropPriceAnalysisPrompt',
  input: {schema: CropPriceAnalysisInputSchema},
  output: {schema: CropPriceAnalysisOutputSchema},
  prompt: `You are an expert agricultural market analyst for India.

  A user wants to know the market price details for a crop.
  - Crop: {{cropName}}
  - Location context: {{district}}, {{state}}

  Please provide a realistic but simulated analysis including:
  1.  'currentPricePerTon': The estimated current market price per ton in INR. Format as '₹X,XXX'.
  2.  'priceHistory': A list of the average price per ton for the last 5 years.
  3.  'priceTrend': An assessment of whether the price trend is 'upward', 'downward', or 'stable'.
  
  The data should be believable for the given crop and region.
  `,
});

const getCropPriceAnalysisFlow = ai.defineFlow(
  {
    name: 'getCropPriceAnalysisFlow',
    inputSchema: CropPriceAnalysisInputSchema,
    outputSchema: CropPriceAnalysisOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    if (!output) {
        throw new Error("Failed to generate price analysis.");
    }
    // Sort data to be safe
    output.priceHistory.sort((a, b) => a.year - b.year);
    return output;
  }
);
