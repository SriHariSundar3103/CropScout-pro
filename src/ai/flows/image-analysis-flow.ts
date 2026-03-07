
'use server';
/**
 * @fileOverview Implements an AI flow for analyzing satellite imagery based on a selected vegetation index.
 *
 * - analyzeImagery - A function that analyzes satellite imagery for a given region and index.
 */

import {ai} from '@/ai/genkit';
import { AnalyzeImageryInputSchema, AnalyzeImageryOutputSchema, type AnalyzeImageryInput, type AnalyzeImageryOutput } from '@/app/definitions';


export async function analyzeImagery(
  input: AnalyzeImageryInput
): Promise<AnalyzeImageryOutput> {
  return imageAnalysisFlow(input);
}

const prompt = ai.definePrompt({
  name: 'imageAnalysisPrompt',
  input: {schema: AnalyzeImageryInputSchema},
  output: {schema: AnalyzeImageryOutputSchema},
  prompt: `You are an expert in agricultural remote sensing. Analyze the provided satellite imagery for the {{region}} region, focusing on the {{vegetationIndex}}.

Provide a concise analysis summary, key metrics, and actionable recommendations for the farmer.

For key metrics, always return 'Soil Disease', 'Soil Temperature', and 'Humidity'. The values should be simulated but realistic for a farming context (e.g., Disease: 'Low risk of fungal pathogens', Temperature: '28°C', Humidity: '65%').

For recommendations, provide a list of 3-4 short, actionable tips separated by periods.

Satellite Imagery: {{media url=sentinelData}}`,
});

const imageAnalysisFlow = ai.defineFlow(
  {
    name: 'imageAnalysisFlow',
    inputSchema: AnalyzeImageryInputSchema,
    outputSchema: AnalyzeImageryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
