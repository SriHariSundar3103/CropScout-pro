
'use server';
/**
 * @fileOverview Implements an AI flow for finding nearby agricultural markets.
 *
 * - findNearbyMarkets - A function that suggests markets for a given crop and location.
 */

import {ai} from '@/ai/genkit';
import { MarketFinderInputSchema, MarketFinderOutputSchema, type MarketFinderInput, type MarketFinderOutput, type Market } from '@/app/definitions';


export async function findNearbyMarkets(
  input: MarketFinderInput
): Promise<MarketFinderOutput> {
  return findNearbyMarketsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'marketFinderPrompt',
  input: {schema: MarketFinderInputSchema},
  output: {schema: MarketFinderOutputSchema},
  prompt: `You are an expert agricultural market analyst for India.
  
  A user is looking for nearby sales markets for their crop.
  - Crop: {{crop}}
  - State: {{state}}
  - District: {{district}}
  
  Please provide a list of 3-5 well-known agricultural markets in or near the specified district that trade the given crop.
  For each market, provide the following:
  1. 'marketName': The official or commonly known name of the market.
  2. 'location': The city or specific area where the market is located.
  
  Generate realistic and actionable market information for a farmer in that region.
  `,
});


const findNearbyMarketsFlow = ai.defineFlow(
  {
    name: 'findNearbyMarketsFlow',
    inputSchema: MarketFinderInputSchema,
    outputSchema: MarketFinderOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error("Failed to find markets from AI.");
    }
    return {
        markets: output.markets,
    };
  }
);
