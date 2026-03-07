
'use server';
/**
 * @fileOverview Implements an AI flow for fetching simulated environmental data for a given set of coordinates.
 *
 * - getEnvironmentalData - A function that fetches environmental data.
 */

import {ai} from '@/ai/genkit';
import { EnvironmentalDataInputSchema, EnvironmentalDataOutputSchema, type EnvironmentalDataInput, type EnvironmentalDataOutput } from '@/app/definitions';


export async function getEnvironmentalData(
  input: EnvironmentalDataInput
): Promise<EnvironmentalDataOutput> {
  return getEnvironmentalDataFlow(input);
}

const prompt = ai.definePrompt({
  name: 'environmentalDataPrompt',
  input: {schema: EnvironmentalDataInputSchema},
  output: {schema: EnvironmentalDataOutputSchema},
  prompt: `You are a geographical data analyst.
  
  A user has provided the following coordinates:
  - Latitude: {{latitude}}
  - Longitude: {{longitude}}
  
  First, identify the 'city' and 'state' for these coordinates.
  
  Then, provide a realistic but simulated set of environmental data for this location:
  1. 'temperature': A current temperature in Celsius.
  2. 'humidity': The current relative humidity as a percentage.
  3. 'waterAvailability': A score from 0-100 representing water availability.
  4. 'soilQuality': A score from 0-100 representing soil quality.
  5. 'solarIntensity': A score from 0-100 representing solar intensity.

  Generate values that are typical for the identified region.
  `,
});


const getEnvironmentalDataFlow = ai.defineFlow(
  {
    name: 'getEnvironmentalDataFlow',
    inputSchema: EnvironmentalDataInputSchema,
    outputSchema: EnvironmentalDataOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error("Failed to generate environmental data from AI.");
    }
    return output;
  }
);
