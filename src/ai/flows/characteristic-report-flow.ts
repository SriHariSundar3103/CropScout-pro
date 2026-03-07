
'use server';
/**
 * @fileOverview Implements an AI flow for generating a detailed report on a soil characteristic.
 *
 * - getDetailedCharacteristicReport - A function that fetches a detailed report for a given characteristic.
 */

import {ai} from '@/ai/genkit';
import { CharacteristicReportInputSchema, CharacteristicReportOutputSchema, type CharacteristicReportInput, type CharacteristicReportOutput } from '@/app/definitions';

export async function getDetailedCharacteristicReport(
  input: CharacteristicReportInput
): Promise<CharacteristicReportOutput> {
  return getDetailedCharacteristicReportFlow(input);
}

const prompt = ai.definePrompt({
  name: 'characteristicReportPrompt',
  input: {schema: CharacteristicReportInputSchema},
  output: {schema: CharacteristicReportOutputSchema},
  prompt: `You are an expert soil scientist providing a detailed analysis report.
  
  The user has selected the following soil characteristic:
  - Characteristic: {{characteristic}}
  - Description: {{description}}

  Based on this, provide a detailed report covering:
  1. 'potentialProblems': Elaborate on the potential issues, drawbacks, or negative implications this characteristic might have on crop health, soil management, or long-term farm viability. Be specific and provide context.
  2. 'solutions': Provide a comprehensive list of solutions, best practices, and mitigation strategies to address the potential problems. This can include soil amendments, specific farming techniques, crop choices, or other management practices.
  
  Present the information in a clear, report-style format. The content should be simulated but realistic and actionable for a farmer.
  `,
});

const getDetailedCharacteristicReportFlow = ai.defineFlow(
  {
    name: 'getDetailedCharacteristicReportFlow',
    inputSchema: CharacteristicReportInputSchema,
    outputSchema: CharacteristicReportOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
