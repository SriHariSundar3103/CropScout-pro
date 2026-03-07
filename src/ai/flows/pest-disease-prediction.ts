
'use server';

/**
 * @fileOverview Provides AI-driven predictions for potential pest and disease outbreaks.
 *
 * - predictPestDiseaseRisk - A function that predicts pest and disease risks.
 */

import {ai} from '@/ai/genkit';
import { PestDiseasePredictionInputSchema, PestDiseasePredictionOutputSchema, type PestDiseasePredictionInput, type PestDiseasePredictionOutput } from '@/app/definitions';


export async function predictPestDiseaseRisk(
  input: PestDiseasePredictionInput
): Promise<PestDiseasePredictionOutput> {
  return predictPestDiseaseRiskFlow(input);
}

const prompt = ai.definePrompt({
  name: 'pestDiseasePredictionPrompt',
  input: {schema: PestDiseasePredictionInputSchema},
  output: {schema: PestDiseasePredictionOutputSchema},
  prompt: `You are an expert agricultural entomologist and plant pathologist. Your task is to predict the risk of pest and disease outbreaks for a specific crop.

  You will be provided with Sentinel satellite data, historical context, crop type, and region.
  
  Based on all this information, perform a comprehensive analysis and provide the following:
  1.  A 'riskAssessment' (e.g., 'Low', 'Moderate', 'High').
  2.  A set of actionable 'recommendations' for prevention and mitigation.
  3.  A 'confidenceLevel' for your prediction (from 0 to 1).

  Simulate a realistic and detailed analysis for an Indian farming context.

  Sentinel Data: {{media url=sentinelData}}
  Historical Data: {{{historicalData}}}
  Crop Type: {{{cropType}}}
  Region: {{{region}}}`,
});

const predictPestDiseaseRiskFlow = ai.defineFlow(
  {
    name: 'predictPestDiseaseRiskFlow',
    inputSchema: PestDiseasePredictionInputSchema,
    outputSchema: PestDiseasePredictionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
