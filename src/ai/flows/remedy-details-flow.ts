
'use server';
/**
 * @fileOverview Implements an AI flow for getting detailed information about a natural remedy.
 *
 * - getRemedyDetails - A function that fetches details for a given remedy.
 */

import {ai} from '@/ai/genkit';
import { RemedyDetailsInputSchema, RemedyDetailsOutputSchema, type RemedyDetailsInput, type RemedyDetailsOutput } from '@/app/definitions';


export async function getRemedyDetails(
  input: RemedyDetailsInput
): Promise<RemedyDetailsOutput> {
  return getRemedyDetailsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'remedyDetailsPrompt',
  input: {schema: RemedyDetailsInputSchema},
  output: {schema: RemedyDetailsOutputSchema},
  prompt: `You are an expert in traditional and organic Indian farming practices.
  
  Your task is to provide detailed information about a specific natural remedy.
  
  Remedy Name: {{remedyName}}

  Please provide the following information based on authentic, traditional knowledge:
  - A detailed 'description' of what the remedy is, its origins, and what pests or diseases it is effective against.
  - A step-by-step guide on 'howToPrepare' it. Include ingredients and measurements.
  - Clear instructions on 'howToUse' it, including application frequency, timing, and any precautions.

  Provide comprehensive, but simulated, information for a typical Indian farming scenario.
  `,
});

const getRemedyDetailsFlow = ai.defineFlow(
  {
    name: 'getRemedyDetailsFlow',
    inputSchema: RemedyDetailsInputSchema,
    outputSchema: RemedyDetailsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
