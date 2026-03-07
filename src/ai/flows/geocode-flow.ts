
'use server';
/**
 * @fileOverview Implements an AI flow for geocoding a location string to latitude and longitude.
 *
 * - geocode - A function that returns coordinates for a given address.
 */

import {ai} from '@/ai/genkit';
import { GeocodeInputSchema, GeocodeOutputSchema, type GeocodeInput, type GeocodeOutput } from '@/app/definitions';


export async function geocode(
  input: GeocodeInput
): Promise<GeocodeOutput> {
  return geocodeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'geocodePrompt',
  input: {schema: GeocodeInputSchema},
  output: {schema: GeocodeOutputSchema},
  prompt: `You are a geocoding expert.
  
  A user has provided the following location: '{{address}}'.
  
  Please provide the precise 'latitude' and 'longitude' for this location.
  Provide only the numerical coordinates.
  `,
});


const geocodeFlow = ai.defineFlow(
  {
    name: 'geocodeFlow',
    inputSchema: GeocodeInputSchema,
    outputSchema: GeocodeOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error("Failed to geocode location from AI.");
    }
    return output;
  }
);
