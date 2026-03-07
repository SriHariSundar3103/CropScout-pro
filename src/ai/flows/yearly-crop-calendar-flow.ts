
'use server';
/**
 * @fileOverview Implements an AI flow for generating a yearly crop calendar for India.
 *
 * - generateYearlyCropCalendar - A function that creates a calendar of seasons, months, and crops.
 */

import {ai} from '@/ai/genkit';
import { GenerateYearlyCropCalendarInputSchema, GenerateYearlyCropCalendarOutputSchema, type GenerateYearlyCropCalendarInput, type GenerateYearlyCropCalendarOutput } from '@/app/definitions';


export async function generateYearlyCropCalendar(
  input: GenerateYearlyCropCalendarInput
): Promise<GenerateYearlyCropCalendarOutput> {
  return generateYearlyCropCalendarFlow(input);
}

const prompt = ai.definePrompt({
  name: 'yearlyCropCalendarPrompt',
  input: {schema: GenerateYearlyCropCalendarInputSchema},
  output: {schema: GenerateYearlyCropCalendarOutputSchema},
  prompt: `You are an expert Indian agronomist.

  Your task is to generate a summary of the main agricultural seasons in India for the year {{year}}.
  
  Please provide a list of the three main seasons: Kharif, Rabi, and Zaid.
  
  For each season, provide:
  1.  'seasonName': The name of the season.
  2.  'months': The typical month range for that season (e.g., "June - October").
  3.  'description': A brief, one-sentence description of the season (e.g., "The monsoon crop season").
  4.  'suggestedCrops': A list of at least 5-7 prominent crops grown during that season in India.

  The output should be structured as a list of season objects.
  `,
});


const generateYearlyCropCalendarFlow = ai.defineFlow(
  {
    name: 'generateYearlyCropCalendarFlow',
    inputSchema: GenerateYearlyCropCalendarInputSchema,
    outputSchema: GenerateYearlyCropCalendarOutputSchema,
  },
  async ({ year }) => {
    const {output} = await prompt({ year });
    if (!output) {
      throw new Error("Failed to generate yearly calendar from AI.");
    }

    return {
        seasons: output.seasons,
    };
  }
);
