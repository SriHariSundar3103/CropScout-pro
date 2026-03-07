
'use server';
/**
 * @fileOverview Implements an AI flow for getting a Tamil quote and crop suggestions for a given month.
 *
 * - getMonthlyInfo - A function that fetches information for a given month.
 */

import {ai} from '@/ai/genkit';
import { MonthlyInfoInputSchema, MonthlyInfoOutputSchema, type MonthlyInfoInput, type MonthlyInfoOutput } from '@/app/definitions';


export async function getMonthlyInfo(
  input: MonthlyInfoInput
): Promise<MonthlyInfoOutput> {
  return getMonthlyInfoFlow(input);
}

const prompt = ai.definePrompt({
  name: 'monthlyInfoPrompt',
  input: {schema: MonthlyInfoInputSchema},
  output: {schema: MonthlyInfoOutputSchema},
  prompt: `You are an expert on Tamil culture and Indian agriculture.
  
  For the given month of '{{month}}', please provide:
  1.  A short, relevant 'tamilQuote' in the Tamil language related to farming, seasons, or the month itself.
  2.  A 'suggestedCrops' list of at least 5 crops that are ideal for planting in India during that month.

  Provide realistic information.
  `,
});


const getMonthlyInfoFlow = ai.defineFlow(
  {
    name: 'getMonthlyInfoFlow',
    inputSchema: MonthlyInfoInputSchema,
    outputSchema: MonthlyInfoOutputSchema,
  },
  async ({ month }) => {
    const {output} = await prompt({ month });
    if (!output) {
      throw new Error("Failed to generate monthly info from AI.");
    }
    return {
        tamilQuote: output.tamilQuote,
        suggestedCrops: output.suggestedCrops,
    };
  }
);
