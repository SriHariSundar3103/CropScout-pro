
'use server';
/**
 * @fileOverview Provides AI-driven predictions for seasonal diseases affecting specific crops.
 *
 * - getSeasonalDiseaseInfo - A function that predicts seasonal disease risks.
 */

import {ai} from '@/ai/genkit';
import { SeasonalDiseaseInputSchema, SeasonalDiseaseOutputSchema, type SeasonalDiseaseInput, type SeasonalDiseaseOutput } from '@/app/definitions';


export async function getSeasonalDiseaseInfo(
  input: SeasonalDiseaseInput
): Promise<SeasonalDiseaseOutput> {
  return getSeasonalDiseaseInfoFlow(input);
}

const prompt = ai.definePrompt({
  name: 'seasonalDiseasePrompt',
  input: {schema: SeasonalDiseaseInputSchema},
  output: {schema: SeasonalDiseaseOutputSchema},
  prompt: `You are an agricultural expert in India.
  
  Your task is to predict potential diseases for a specific crop during a given month.
  
  Crop Name: {{cropName}}
  Month: {{month}}

  Please provide a list of common diseases that affect this crop in India during the specified month. For each disease, estimate the likelihood of affection as a percentage.
  
  Provide realistic, but simulated, data for a typical Indian farming context.
  `,
});

const getSeasonalDiseaseInfoFlow = ai.defineFlow(
  {
    name: 'getSeasonalDiseaseInfoFlow',
    inputSchema: SeasonalDiseaseInputSchema,
    outputSchema: SeasonalDiseaseOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
