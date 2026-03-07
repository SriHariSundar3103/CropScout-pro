
'use server';
/**
 * @fileOverview Implements an AI flow for getting treatment solutions and timelines for crop diseases.
 *
 * - getDiseaseSolution - A function that fetches a solution for a given disease and crop.
 */

import {ai} from '@/ai/genkit';
import { DiseaseSolutionInputSchema, DiseaseSolutionOutputSchema, type DiseaseSolutionInput, type DiseaseSolutionOutput } from '@/app/definitions';


export async function getDiseaseSolution(
  input: DiseaseSolutionInput
): Promise<DiseaseSolutionOutput> {
  return diseaseSolutionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'diseaseSolutionPrompt',
  input: {schema: DiseaseSolutionInputSchema},
  output: {schema: DiseaseSolutionOutputSchema},
  prompt: `You are an expert plant pathologist and agricultural scientist.
  
  Your task is to provide a detailed treatment plan for a specific crop disease.
  
  Crop Name: {{cropName}}
  Disease Name: {{diseaseName}}

  First, verify if the given disease is known to affect the given crop. If it is not a valid or common pairing, return an empty string for the 'solution' and an empty array for the 'cureTimeline'.

  If it is a valid pairing, please provide the following based on comprehensive, up-to-date agricultural knowledge:
  1.  A comprehensive, step-by-step 'solution' to treat the disease. This should be a detailed report. Include both chemical (e.g., fungicides with active ingredients) and organic/biological treatment options if available. Be specific about application methods, dosages, and frequencies. Mention any cultural practices (like pruning or changing irrigation) that would help.
  2.  A 'cureTimeline' detailing the recovery process. Break it down into logical stages (e.g., Day 1-3, Week 1, Week 2). For each stage, describe the specific 'action' to take and the 'expectedOutcome' in detail (e.g., 'Yellowing of leaves should reduce by 20%').
  
  Provide realistic, but simulated, data for a typical Indian farming scenario.
  `,
});

const diseaseSolutionFlow = ai.defineFlow(
  {
    name: 'diseaseSolutionFlow',
    inputSchema: DiseaseSolutionInputSchema,
    outputSchema: DiseaseSolutionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
