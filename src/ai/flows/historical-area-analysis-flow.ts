
'use server';
/**
 * @fileOverview Implements an AI flow for generating historical environmental data for a given geographical area.
 *
 * - getHistoricalAreaAnalysis - A function that fetches a 10-year analysis for a given bounding box.
 */

import {ai} from '@/ai/genkit';
import { HistoricalAreaAnalysisInputSchema, HistoricalAreaAnalysisOutputSchema, type HistoricalAreaAnalysisInput, type HistoricalAreaAnalysisOutput } from '@/app/definitions';

export async function getHistoricalAreaAnalysis(
  input: HistoricalAreaAnalysisInput
): Promise<HistoricalAreaAnalysisOutput> {
  return getHistoricalAreaAnalysisFlow(input);
}

const prompt = ai.definePrompt({
  name: 'historicalAreaAnalysisPrompt',
  input: {schema: HistoricalAreaAnalysisInputSchema},
  output: {schema: HistoricalAreaAnalysisOutputSchema},
  prompt: `You are an expert agricultural and climate data simulator for India.
  
  A user has defined a geographical area with the following bounding box coordinates:
  - North: {{north}}
  - South: {{south}}
  - East: {{east}}
  - West: {{west}}
  
  Please generate a realistic but simulated report covering the last 10 years for this specific area. The report should include:
  
  1. 'temperatureData': A list of 10 entries, one for each year. For each year, provide the average annual temperature ('avgTemp') in Celsius. Show a plausible trend (e.g., slight warming).
  2. 'waterLevelData': A list of 10 entries, one for each year. For each year, provide the average underground water level ('level') in meters below the ground (should be a positive number). Show a plausible trend (e.g., declining water levels).
  3. 'weatherEvents': A list of 2-4 significant weather events that occurred within the last 10 years. For each event, provide the 'year' it happened, the 'event' type (e.g., 'Drought', 'Flood', 'Unseasonal Rains', 'Heatwave'), and a brief 'summary' of its impact on agriculture in that area.
  
  Ensure the data is consistent and believable for a region in India defined by the given coordinates.
  `,
});

const getHistoricalAreaAnalysisFlow = ai.defineFlow(
  {
    name: 'getHistoricalAreaAnalysisFlow',
    inputSchema: HistoricalAreaAnalysisInputSchema,
    outputSchema: HistoricalAreaAnalysisOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error("Failed to generate historical analysis.");
    }
    // Sort the data by year to be safe
    output.temperatureData.sort((a, b) => a.year - b.year);
    output.waterLevelData.sort((a, b) => a.year - b.year);
    output.weatherEvents.sort((a, b) => a.year - b.year);
    return output;
  }
);
