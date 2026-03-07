
'use server';
/**
 * @fileOverview Implements the Crop Outcome Forecasting flow using available sensor data.
 *
 * - forecastCropOutcome - A function that forecasts potential agricultural outcomes.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { getEnvironmentalData } from './environmental-data-flow';
import { getSensorData } from './sensor-data-flow';
import { geocode } from './geocode-flow';
import { 
    ForecastCropOutcomeInputSchema,
    ForecastCropOutcomeOutputSchema,
    ForecastSchema,
    type ForecastCropOutcomeInput,
    type ForecastCropOutcomeOutput
} from '@/app/definitions';


export async function forecastCropOutcome(input: ForecastCropOutcomeInput): Promise<ForecastCropOutcomeOutput> {
  return forecastCropOutcomeFlow(input);
}

const forecastPrompt = ai.definePrompt({
  name: 'cropOutcomeForecastingPrompt',
  input: {schema: z.object({ 
    cropName: z.string(),
    temperature: z.number(),
    waterAvailability: z.number(),
    soilQuality: z.number(),
  })},
  output: {schema: ForecastSchema},
  prompt: `You are an advanced agricultural simulation AI.

  A user wants to forecast the outcome for a '{{cropName}}' crop based on the following environmental conditions:
  - Average Temperature: {{temperature}}°C
  - Water Availability Score: {{waterAvailability}}/100
  - Soil Quality Score: {{soilQuality}}/100

  Based on these inputs, provide a detailed forecast including:
  1.  'predictedYield': A realistic yield prediction in tons per acre.
  2.  'yieldPotential': The percentage of the crop's maximum theoretical yield under these conditions.
  3.  'growthStage': The likely final growth stage the crop will reach (e.g., if conditions are poor, it might not reach 'Harvest-Ready').
  4.  'recommendations': A list of 2-3 concise, actionable recommendations for the farmer.
  5.  'confidence': Your confidence in this prediction from 0 to 1.
  
  Generate realistic but simulated data. For example, very high temperatures might reduce yield potential and prevent the crop from reaching the final growth stage.
  `,
});

const forecastCropOutcomeFlow = ai.defineFlow(
  {
    name: 'forecastCropOutcomeFlow',
    inputSchema: ForecastCropOutcomeInputSchema,
    outputSchema: ForecastCropOutcomeOutputSchema,
  },
  async ({ cropName, state, district }) => {
    // 1. Geocode location
    const location = await geocode({ address: `${district}, ${state}, India` });

    // 2. Get Environmental Data
    const envData = await getEnvironmentalData({ latitude: location.latitude, longitude: location.longitude });

    // 3. Get Sensor Data
    const sensorData = await getSensorData({ state, district });
    
    // 4. Get Forecast
    const { output: forecast } = await forecastPrompt({
        cropName,
        temperature: envData.temperature,
        waterAvailability: envData.waterAvailability,
        soilQuality: envData.soilQuality,
    });
    if (!forecast) {
        throw new Error("Failed to generate crop outcome forecast.");
    }

    return { 
        location,
        envData,
        sensorData,
        forecast,
    };
  }
);
