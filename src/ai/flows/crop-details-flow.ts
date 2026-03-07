
'use server';
/**
 * @fileOverview Implements an AI flow for getting detailed information about a specific crop.
 *
 * - getCropDetails - A function that fetches details for a given crop and area.
 */

import {ai} from '@/ai/genkit';
import { CropDetailsInputSchema, CropDetailsOutputSchema, type CropDetailsInput, type CropDetailsOutput } from '@/app/definitions';


export async function getCropDetails(
  input: CropDetailsInput
): Promise<CropDetailsOutput> {
  return getCropDetailsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'cropDetailsPrompt',
  input: {schema: CropDetailsInputSchema},
  output: {schema: CropDetailsOutputSchema},
  prompt: `You are an agricultural expert in India.
  
  Your task is to provide key cultivation details for a specific crop based on the farmer's land area.
  
  Crop Name: {{cropName}}
  Farmer's Land Area: {{{areaInAcres}}} acres

  Please provide the following information, formatted for an Indian context:
  - The typical duration of the crop from sowing to harvest.
  - The general water capacity/requirement.
  - An estimated cost of cultivation for the specified area in Indian Rupees (INR).
  - The total estimated water needed for the crop cycle for the specified area.

  Provide realistic, but simulated, data for a typical Indian farming scenario.
  `,
});

const getCropDetailsFlow = ai.defineFlow(
  {
    name: 'getCropDetailsFlow',
    inputSchema: CropDetailsInputSchema,
    outputSchema: CropDetailsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
