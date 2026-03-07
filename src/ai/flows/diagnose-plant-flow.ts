
'use server';
/**
 * @fileOverview A plant problem diagnosis AI agent.
 *
 * - diagnosePlant - A function that handles the plant diagnosis process.
 */

import {ai} from '@/ai/genkit';
import { DiagnosePlantInputSchema, DiagnosePlantOutputSchema, type DiagnosePlantInput, type DiagnosePlantOutput } from '@/app/definitions';


export async function diagnosePlant(input: DiagnosePlantInput): Promise<DiagnosePlantOutput> {
  return diagnosePlantFlow(input);
}

const prompt = ai.definePrompt({
  name: 'diagnosePlantPrompt',
  input: {schema: DiagnosePlantInputSchema},
  output: {schema: DiagnosePlantOutputSchema},
  prompt: `You are an expert botanist specializing in diagnosing plant illnesses.

You will receive a photo of a plant. Your task is to first identify if it is indeed a plant.
If it is, identify its common and Latin names.
Then, diagnose the plant's health. Determine if it is healthy or has any diseases or pests.
Provide a clear diagnosis and set the 'isHealthy' field accordingly.

If a disease is detected, identify it and provide a confidence score. If healthy, state that.
Provide a concise treatment recommendation if a disease is found.

Photo: {{media url=photoDataUri}}`,
});

const diagnosePlantFlow = ai.defineFlow(
  {
    name: 'diagnosePlantFlow',
    inputSchema: DiagnosePlantInputSchema,
    outputSchema: DiagnosePlantOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
