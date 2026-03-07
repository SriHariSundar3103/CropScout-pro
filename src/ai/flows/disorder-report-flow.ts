
'use server';
/**
 * @fileOverview Implements an AI flow for generating a historical report of crop disorders.
 *
 * - getDisorderReport - A function that fetches a report for a given location and year.
 */

import {ai} from '@/ai/genkit';
import { DisorderReportInputSchema, DisorderReportOutputSchema, type DisorderReportInput, type DisorderReportOutput, type DisorderItem } from '@/app/definitions';


export async function getDisorderReport(
  input: DisorderReportInput
): Promise<DisorderReportOutput> {
  return getDisorderReportFlow(input);
}

const prompt = ai.definePrompt({
  name: 'disorderReportPrompt',
  input: {schema: DisorderReportInputSchema},
  output: {schema: DisorderReportOutputSchema},
  prompt: `You are an agricultural historian and analyst for India.
  
  A user has requested a simulated historical report of common crop disorders for a specific location and year.
  - Year: {{year}}
  - State: {{state}}
  - District: {{district}}
  
  Please provide a list of 3-5 common crop disorders that might have been prevalent in that region during that year. For each disorder, provide:
  1. 'disorderName': The common name of the disease or pest.
  2. 'affectedCrops': A list of crops that are typically affected by this disorder.
  3. 'summary': A brief explanation of the disorder, its impact, and the likely environmental conditions that favor it.
  
  Generate realistic and informative content suitable for a farmer's review.
  `,
});


const getDisorderReportFlow = ai.defineFlow(
  {
    name: 'getDisorderReportFlow',
    inputSchema: DisorderReportInputSchema,
    outputSchema: DisorderReportOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error("Failed to generate disorder report from AI.");
    }
    return {
        report: output.report,
    };
  }
);
