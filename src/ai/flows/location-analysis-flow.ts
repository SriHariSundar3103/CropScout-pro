
'use server';
/**
 * @fileOverview Implements an AI flow for analyzing a given location in India.
 *
 * - analyzeLocation - A function that analyzes a location based on selected criteria.
 */

import {ai} from '@/ai/genkit';
import { AnalyzeLocationInputSchema, AnalyzeLocationOutputSchema, type AnalyzeLocationInput, type AnalyzeLocationOutput } from '@/app/definitions';


export async function analyzeLocation(
  input: AnalyzeLocationInput
): Promise<AnalyzeLocationOutput> {
  return locationAnalysisFlow(input);
}

const prompt = ai.definePrompt({
  name: 'locationAnalysisPrompt',
  input: {schema: AnalyzeLocationInputSchema},
  output: {schema: AnalyzeLocationOutputSchema},
  prompt: `You are an expert agricultural and geographical analyst specializing in India.
  
  Your task is to provide a detailed report for the district of {{district}} in the state of {{state}}.
  
  The user has requested information on the following topics:
  {{#each details}}
  - {{{this}}}
  {{/each}}

  For each requested topic, provide a 'topic' and structured 'data'.
  - If asked for "Soil Type", provide the predominant soil type(s) in the 'value' field (e.g., 'Alluvial soil').
  - If asked for "Humidity", provide a numerical percentage in the 'value' field and '%' as the 'unit'.
  - If asked for "Moisture", provide a numerical percentage in the 'value' field and '%' as the 'unit'.
  - If asked for "Nutrient Levels", provide a breakdown of N, P, K levels in the 'value' field (e.g., 'N: High, P: Med, K: Low').
  - If a topic is not valid (e.g., "Stock Market"), for its 'value', state that you cannot provide information.
  - For topics that are not numerical, the 'unit' can be an empty string.

  Also, based on general knowledge and recent weather patterns for the region, determine if the area is currently experiencing drought conditions and set 'isDrought' to true or false.

  Structure your response as a list of analysis items.
  `,
});

const locationAnalysisFlow = ai.defineFlow(
  {
    name: 'locationAnalysisFlow',
    inputSchema: AnalyzeLocationInputSchema,
    outputSchema: AnalyzeLocationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

