
'use server';
/**
 * @fileOverview Implements an AI flow for suggesting natural and Siddha remedies for plant diseases.
 *
 * - suggestNaturalRemedies - A function that suggests remedies for a given plant disease.
 */

import {ai} from '@/ai/genkit';
import { NaturalRemedySuggestionInputSchema, NaturalRemedySuggestionOutputSchema, type NaturalRemedySuggestionInput, type NaturalRemedySuggestionOutput } from '@/app/definitions';


export async function suggestNaturalRemedies(
  input: NaturalRemedySuggestionInput
): Promise<NaturalRemedySuggestionOutput> {
  return suggestNaturalRemediesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'naturalRemedySuggestionPrompt',
  input: {schema: NaturalRemedySuggestionInputSchema},
  output: {schema: NaturalRemedySuggestionOutputSchema},
  prompt: `You are an expert in traditional Indian agriculture, specializing in natural and Siddha medicine for plant diseases.
  
  Please provide a list of natural and Siddha remedies for the following plant disease: '{{diseaseName}}'.
  
  For each remedy, provide its 'name', a short 'description' of its primary use and benefits, and an estimated 'effectiveness' as a percentage (from 0 to 100).
  
  Provide a list of at least 5 suggestions. The information should be authentic and practical for an Indian farming context.
  `,
});


const suggestNaturalRemediesFlow = ai.defineFlow(
  {
    name: 'suggestNaturalRemediesFlow',
    inputSchema: NaturalRemedySuggestionInputSchema,
    outputSchema: NaturalRemedySuggestionOutputSchema,
  },
  async ({ diseaseName }) => {
    const {output} = await prompt({ diseaseName });
    if (!output) {
      throw new Error("Failed to generate remedy suggestions from AI.");
    }
    return {
        suggestions: output.suggestions,
    };
  }
);
