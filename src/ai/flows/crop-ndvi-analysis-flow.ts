
'use server';
/**
 * @fileOverview Implements an AI flow for getting a simulated NDVI analysis for a crop.
 *
 * - getNdviAnalysisForCrop - A function that fetches NDVI analysis for a given crop.
 */

import {ai} from '@/ai/genkit';
import { NdviAnalysisInputSchema, NdviAnalysisOutputSchema, type NdviAnalysisInput, type NdviAnalysisOutput } from '@/app/definitions';


export async function getNdviAnalysisForCrop(
  input: NdviAnalysisInput
): Promise<NdviAnalysisOutput> {
  return getNdviAnalysisForCropFlow(input);
}

const prompt = ai.definePrompt({
  name: 'ndviAnalysisPrompt',
  input: {schema: NdviAnalysisInputSchema},
  output: {schema: NdviAnalysisOutputSchema},
  prompt: `You are an expert in remote sensing and agricultural analysis.
  
  A user wants a simulated NDVI (Normalized Difference Vegetation Index) analysis for the following crop: '{{cropName}}'.

  Please provide a realistic but simulated report including:
  1. 'ndviScore': A single NDVI value between -1 and 1. A typical healthy crop is between 0.6 and 0.9.
  2. 'summary': A paragraph explaining the NDVI score and what it indicates about the health, density, and vigor of the specified crop.
  3. 'keyMetrics': A list of 3-4 related metrics. Examples include 'Vegetation Cover', 'Chlorophyll Content', 'Leaf Area Index', or 'Water Stress'. Provide a name, a percentage value, and '%' as the unit for each.
  `,
});

const getNdviAnalysisForCropFlow = ai.defineFlow(
  {
    name: 'getNdviAnalysisForCropFlow',
    inputSchema: NdviAnalysisInputSchema,
    outputSchema: NdviAnalysisOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
