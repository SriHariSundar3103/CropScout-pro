
'use server';
/**
 * @fileOverview Implements an AI flow for analyzing the gas composition of a given soil type.
 *
 * - getSoilGasComposition - A function that fetches the gas composition for a soil.
 */

import {ai} from '@/ai/genkit';
import { SoilGasAnalysisInputSchema, SoilGasAnalysisOutputSchema, type SoilGasAnalysisInput, type SoilGasAnalysisOutput, type GasComponent } from '@/app/definitions';


export async function getSoilGasComposition(
  input: SoilGasAnalysisInput
): Promise<SoilGasAnalysisOutput> {
  return getSoilGasCompositionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'soilGasAnalysisPrompt',
  input: {schema: SoilGasAnalysisInputSchema},
  output: {schema: SoilGasAnalysisOutputSchema},
  prompt: `You are a soil scientist and chemist.
  
  A user has provided a soil type: '{{soilName}}'.
  
  Please provide a typical composition of gases found in the air within this soil type. List the major components (like Nitrogen, Oxygen, Carbon Dioxide) and any other significant trace gases. Provide a realistic, but simulated, percentage for each gas.
  
  The total percentage should be close to 100%. Provide at least 3-5 gases.
  `,
});


const getSoilGasCompositionFlow = ai.defineFlow(
  {
    name: 'getSoilGasCompositionFlow',
    inputSchema: SoilGasAnalysisInputSchema,
    outputSchema: SoilGasAnalysisOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error("Failed to generate soil gas composition from AI.");
    }
    return {
        composition: output.composition,
    };
  }
);
