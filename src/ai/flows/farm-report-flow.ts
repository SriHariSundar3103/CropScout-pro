
'use server';
/**
 * @fileOverview Implements an AI flow for generating a daily farm report.
 *
 * - generateFarmReport - A function that creates a comprehensive report for a given crop and location.
 */

import {ai} from '@/ai/genkit';
import { FarmReportInputSchema, FarmReportOutputSchema, type FarmReportInput, type FarmReportOutput } from '@/app/definitions';


export async function generateFarmReport(
  input: FarmReportInput
): Promise<FarmReportOutput> {
  return generateFarmReportFlow(input);
}

const prompt = ai.definePrompt({
  name: 'farmReportPrompt',
  input: {schema: FarmReportInputSchema},
  output: {schema: FarmReportOutputSchema},
  prompt: `You are an expert agricultural advisor compiling a personalized daily report for a farmer in India.

  **Farmer's Context:**
  - **Crop:** {{crop}}
  - **Location:** {{district}}, {{state}}
  - **Date:** Today

  Please generate a comprehensive, simulated report covering the following four sections. Be concise but informative.

  1.  **Weather Forecast:** Provide a brief summary for the next 24 hours.
        - Example: "Expect partly cloudy skies with a high of 32°C. Low chance of rain. Humidity will be around 70%."

  2.  **Pest & Disease Outlook:** Based on the crop, location, and typical seasonal patterns, provide a predictive outlook.
        - Example: "Conditions are favorable for aphid activity on cotton. Scout fields, especially near the edges. Low risk of fungal diseases today."

  3.  **Recommended Tasks:** Suggest a checklist of 3-5 actionable tasks for the day.
        - Example: "Check soil moisture in the west field.", "Prepare sprayer for potential pesticide application.", "Monitor new growth for signs of nutrient deficiency."

  4.  **Market Snapshot:** Give a brief, simulated update on the local market for the specified crop.
        - Example: "Local mandi prices for {{crop}} are stable, with a slight upward trend expected in the coming week due to increased demand."

  Generate realistic and practical information tailored to the user's context.
  `,
});


const generateFarmReportFlow = ai.defineFlow(
  {
    name: 'generateFarmReportFlow',
    inputSchema: FarmReportInputSchema,
    outputSchema: FarmReportOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error("Failed to generate farm report from AI.");
    }

    return output;
  }
);
