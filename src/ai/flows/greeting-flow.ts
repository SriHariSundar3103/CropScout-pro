
'use server';
/**
 * @fileOverview A simple AI greeting generator using OpenAI.
 *
 * - generateGreeting - A function that creates a greeting for a given name.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { GreetingInputSchema, GreetingOutputSchema, type GreetingInput, type GreetingOutput } from '@/app/definitions';


export async function generateGreeting(input: GreetingInput): Promise<GreetingOutput> {
  return generateGreetingFlow(input);
}

const prompt = ai.definePrompt({
  name: 'greetingPrompt',
  input: {schema: GreetingInputSchema},
  output: {schema: GreetingOutputSchema},
  // We need to specify the model here to use OpenAI
  model: 'openai/gpt-3.5-turbo', 
  prompt: `Generate a short, creative, and friendly greeting for a user named {{name}}.`,
});

const generateGreetingFlow = ai.defineFlow(
  {
    name: 'generateGreetingFlow',
    inputSchema: GreetingInputSchema,
    outputSchema: GreetingOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error('Failed to generate greeting from AI.');
    }
    return output;
  }
);
