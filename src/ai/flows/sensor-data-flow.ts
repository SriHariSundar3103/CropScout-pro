
'use server';
/**
 * @fileOverview Implements an AI flow for fetching simulated sensor data for a given location.
 *
 * - getSensorData - A function that fetches environmental sensor data.
 */

import {ai} from '@/ai/genkit';
import { SensorDataInputSchema, SensorDataOutputSchema, type SensorDataInput, type SensorDataOutput } from '@/app/definitions';


export async function getSensorData(
  input: SensorDataInput
): Promise<SensorDataOutput> {
  return getSensorDataFlow(input);
}

const prompt = ai.definePrompt({
  name: 'sensorDataPrompt',
  input: {schema: SensorDataInputSchema},
  output: {schema: SensorDataOutputSchema},
  prompt: `You are a geographical data analyst for India.
  
  A user has requested simulated environmental sensor data for the following location:
  - State: {{state}}
  - District: {{district}}
  
  Please provide a realistic but simulated set of data for the following categories:
  1. 'airQuality': Provide metrics for 'Oxygen' (in %), 'Carbon Dioxide' (in %), 'PM2.5' (in µg/m³), and 'AQI' (index value).
  2. 'waterQuality': Provide metrics for 'pH' (pH scale), 'Turbidity' (in NTU), and 'Dissolved Oxygen' (in mg/L).
  3. 'soilNutrients': Provide metrics for 'Nitrogen (N)', 'Phosphorus (P)', and 'Potassium (K)' (all in kg/ha).

  Generate values that are typical for the specified region. For each metric, include its name, a numeric value, and its unit. Ensure Oxygen and Carbon Dioxide percentages are realistic for atmospheric air.
  `,
});


const getSensorDataFlow = ai.defineFlow(
  {
    name: 'getSensorDataFlow',
    inputSchema: SensorDataInputSchema,
    outputSchema: SensorDataOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error("Failed to generate sensor data from AI.");
    }
    return output;
  }
);
