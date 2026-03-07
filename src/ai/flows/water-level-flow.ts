
'use server';
/**
 * @fileOverview Implements an AI flow for fetching historical underground water levels.
 *
 * - getUndergroundWaterLevel - A function that fetches data for a given location.
 */

import {ai} from '@/ai/genkit';
import { UndergroundWaterLevelInputSchema, UndergroundWaterLevelOutputSchema, type UndergroundWaterLevelInput, type UndergroundWaterLevelOutput, type WaterLevelData } from '@/app/definitions';


export async function getUndergroundWaterLevel(
  input: UndergroundWaterLevelInput
): Promise<UndergroundWaterLevelOutput> {
  return getUndergroundWaterLevelFlow(input);
}

const prompt = ai.definePrompt({
  name: 'undergroundWaterLevelPrompt',
  input: {schema: UndergroundWaterLevelInputSchema},
  output: {schema: UndergroundWaterLevelOutputSchema},
  prompt: `You are an expert hydrogeologist providing historical data for India.
  
  A user has requested a simulated report of the average underground water level for the last 5 years for a specific location.
  - City: {{city}}
  - District: {{district}}
  
  Please provide a list of 5 data points, one for each of the last five years. For each data point, provide:
  1. 'year': The specific year.
  2. 'level': The simulated average underground water level in meters below ground level. The value should be positive.

  Generate realistic and informative content. The trend can be either increasing, decreasing, or stable.
  `,
});


const getUndergroundWaterLevelFlow = ai.defineFlow(
  {
    name: 'getUndergroundWaterLevelFlow',
    inputSchema: UndergroundWaterLevelInputSchema,
    outputSchema: UndergroundWaterLevelOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error("Failed to generate water level data from AI.");
    }
    return {
        waterLevels: output.waterLevels.sort((a, b) => a.year - b.year),
    };
  }
);
