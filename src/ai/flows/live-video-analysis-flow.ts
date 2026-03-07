
'use server';
/**
 * @fileOverview A plant problem diagnosis AI agent that works with live video streams.
 *
 * - liveVideoAnalysis - A function that handles the plant diagnosis process from a video feed.
 */

import {ai} from '@/ai/genkit';
import { LiveVideoAnalysisInputSchema, LiveVideoAnalysisOutputSchema, type LiveVideoAnalysisInput, type LiveVideoAnalysisOutput } from '@/app/definitions';


export async function liveVideoAnalysis(input: LiveVideoAnalysisInput): Promise<LiveVideoAnalysisOutput> {
  return liveVideoAnalysisFlow(input);
}

const prompt = ai.definePrompt({
  name: 'liveVideoAnalysisPrompt',
  input: {schema: LiveVideoAnalysisInputSchema},
  output: {schema: LiveVideoAnalysisOutputSchema},
  prompt: `You are an expert botanist AI specializing in diagnosing plant illnesses from a live video feed.

You will receive a sequence of image frames. Your task is to analyze these frames to identify the plant and its health status.
- First, determine if the subject is a plant.
- If it is a plant, identify its common and Latin names.
- Then, diagnose the plant's health. Look for signs of disease or pests across the frames.
- If a disease is detected, identify it and provide a confidence score. If healthy, state that.
- Provide a concise treatment recommendation if a disease is found.

Prioritize the clearest frames for your analysis. The plant may be moving, so synthesize information from all provided frames for the most accurate diagnosis.

Frames:
{{#each videoFrames}}
{{media url=this}}
{{/each}}
`,
});

const liveVideoAnalysisFlow = ai.defineFlow(
  {
    name: 'liveVideoAnalysisFlow',
    inputSchema: LiveVideoAnalysisInputSchema,
    outputSchema: LiveVideoAnalysisOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
