
'use server';
/**
 * @fileOverview Implements an AI flow for suggesting pesticides for a specific crop.
 *
 * - suggestPesticides - A function that suggests pesticides for a given crop.
 */

import {ai} from '@/ai/genkit';
import { PesticideSuggestionInputSchema, PesticideSuggestionOutputSchema, type PesticideSuggestionInput, type PesticideSuggestionOutput } from '@/app/definitions';


export async function suggestPesticides(
  input: PesticideSuggestionInput
): Promise<PesticideSuggestionOutput> {
  return suggestPesticidesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'pesticideSuggestionPrompt',
  input: {schema: PesticideSuggestionInputSchema},
  output: {schema: PesticideSuggestionOutputSchema},
  prompt: `You are an agricultural expert specializing in pest control in India.
  
  Please suggest a list of common and effective pesticides for the following crop: '{{cropName}}'.
  
  For each pesticide, provide its 'name', a short 'description' of its primary use (e.g., what pests it targets), and its estimated 'effectiveness' as a percentage.
  
  Provide a list of at least 5-7 suggestions. The information should be realistic for an Indian farming context.
  `,
});


const suggestPesticidesFlow = ai.defineFlow(
  {
    name: 'suggestPesticidesFlow',
    inputSchema: PesticideSuggestionInputSchema,
    outputSchema: PesticideSuggestionOutputSchema,
  },
  async ({ cropName }) => {
    const {output} = await prompt({ cropName });
    if (!output) {
      throw new Error("Failed to generate pesticide suggestions from AI.");
    }
    return {
        suggestions: output.suggestions,
    };
  }
);
