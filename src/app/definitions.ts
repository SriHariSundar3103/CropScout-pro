
import { z } from 'zod';
import { SoilCharacteristicSchema as appSoilCharacteristicSchema } from '@/lib/schemas';

// Base Schemas from lib
export const SoilCharacteristicSchema = appSoilCharacteristicSchema;
export type SoilCharacteristic = z.infer<typeof SoilCharacteristicSchema>;

// AI Flow Schemas
export const PestDiseasePredictionInputSchema = z.object({
  sentinelData: z
    .string()
    .describe(
      'Sentinel satellite data as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.'
    ),
  historicalData: z
    .string()
    .describe('Historical data on pest and disease outbreaks in the region.'),
  cropType: z.string().describe('The type of crop being grown.'),
  region: z.string().describe('The region where the crop is being grown.'),
});
export type PestDiseasePredictionInput = z.infer<typeof PestDiseasePredictionInputSchema>;

export const PestDiseasePredictionOutputSchema = z.object({
  riskAssessment: z
    .string()
    .describe('An assessment of the risk of pest and disease outbreaks.'),
  recommendations: z
    .string()
    .describe('Recommendations for preventing pest and disease outbreaks.'),
  confidenceLevel: z
    .number()
    .describe('The confidence level of the prediction (0-1).'),
});
export type PestDiseasePredictionOutput = z.infer<typeof PestDiseasePredictionOutputSchema>;


export const ForecastCropOutcomeInputSchema = z.object({
  cropName: z.string().describe("The name of the crop being simulated."),
  state: z.string().describe("The state in India where the crop is."),
  district: z.string().describe("The district in the state."),
});
export type ForecastCropOutcomeInput = z.infer<typeof ForecastCropOutcomeInputSchema>;

export const GeocodeOutputSchema = z.object({
  latitude: z.number().describe('The latitude of the location.'),
  longitude: z.number().describe('The longitude of the location.'),
});
export type GeocodeOutput = z.infer<typeof GeocodeOutputSchema>;

export const EnvironmentalDataOutputSchema = z.object({
  city: z.string().describe("The city identified from the coordinates."),
  state: z.string().describe("The state identified from the coordinates."),
  temperature: z.number().describe("The simulated current temperature in Celsius."),
  humidity: z.number().describe("The simulated current relative humidity as a percentage."),
  waterAvailability: z.number().describe("The simulated water availability score (0-100)."),
  soilQuality: z.number().describe("The simulated soil quality score (0-100)."),
  solarIntensity: z.number().describe("A score from 0-100 representing solar intensity."),
});
export type EnvironmentalDataOutput = z.infer<typeof EnvironmentalDataOutputSchema>;

export const MetricSchema = z.object({
    name: z.string().describe("The name of the metric (e.g., 'PM2.5', 'pH', 'Nitrogen')."),
    value: z.number().describe("The numeric value of the metric."),
    unit: z.string().describe("The unit of measurement (e.g., 'µg/m³', 'pH', 'kg/ha')."),
});
export type Metric = z.infer<typeof MetricSchema>;

export const SensorDataOutputSchema = z.object({
  airQuality: z.array(MetricSchema).describe("A list of key air quality metrics."),
  waterQuality: z.array(MetricSchema).describe("A list of key water quality metrics."),
  soilNutrients: z.array(MetricSchema).describe("A list of key soil nutrient metrics."),
});
export type SensorDataOutput = z.infer<typeof SensorDataOutputSchema>;

export const ForecastSchema = z.object({
  predictedYield: z.string().describe("The predicted yield in tons per acre (e.g., '2.5 tons/acre')."),
  yieldPotential: z.number().min(0).max(100).describe("The percentage of maximum potential yield (0-100)."),
  growthStage: z.enum(["Germination", "Vegetative", "Flowering", "Fruiting", "Harvest-Ready"]).describe("The predicted final growth stage of the crop under these conditions."),
  recommendations: z.array(z.string()).describe('A list of 2-3 actionable recommendations to improve the outcome.'),
  confidence: z.number().min(0).max(1).describe("The confidence level of the prediction (0-1)."),
});
export type Forecast = z.infer<typeof ForecastSchema>;

export const ForecastCropOutcomeOutputSchema = z.object({
    location: GeocodeOutputSchema,
    envData: EnvironmentalDataOutputSchema,
    sensorData: SensorDataOutputSchema,
    forecast: ForecastSchema,
});
export type ForecastCropOutcomeOutput = z.infer<typeof ForecastCropOutcomeOutputSchema>;

export const GeocodeInputSchema = z.object({
  address: z.string().describe('The address or location name to geocode.'),
});
export type GeocodeInput = z.infer<typeof GeocodeInputSchema>;

export const EnvironmentalDataInputSchema = z.object({
  latitude: z.number().describe('The latitude of the location.'),
  longitude: z.number().describe('The longitude of the location.'),
});
export type EnvironmentalDataInput = z.infer<typeof EnvironmentalDataInputSchema>;

export const SensorDataInputSchema = z.object({
  state: z.string().describe('The state in India.'),
  district: z.string().describe('The district in the state.'),
});
export type SensorDataInput = z.infer<typeof SensorDataInputSchema>;

export const AnalyzeImageryInputSchema = z.object({
  sentinelData: z
    .string()
    .describe(
      "Sentinel satellite imagery data as a data URI. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  region: z.string().describe('The geographical region being analyzed.'),
  vegetationIndex: z
    .string()
    .describe('The vegetation index to focus on (e.g., NDVI, EVI, NDWI).'),
});
export type AnalyzeImageryInput = z.infer<typeof AnalyzeImageryInputSchema>;

export const AnalyzeImageryOutputSchema = z.object({
  analysisSummary: z
    .string()
    .describe('A summary of the analysis based on the vegetation index.'),
  keyMetrics: z.record(z.string(), z.string()).describe('Key metrics derived from the analysis, like soil disease, temperature, and humidity.'),
  recommendations: z
    .string()
    .describe('Actionable recommendations based on the findings, formatted as a period-separated list.'),
});
export type AnalyzeImageryOutput = z.infer<typeof AnalyzeImageryOutputSchema>;

export const DiagnosePlantInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a plant, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type DiagnosePlantInput = z.infer<typeof DiagnosePlantInputSchema>;

export const DiagnosePlantOutputSchema = z.object({
  identification: z.object({
    isPlant: z.boolean().describe('Whether or not the input is a plant.'),
    commonName: z.string().describe('The name of the identified plant.'),
    latinName: z.string().describe('The Latin name of the identified plant.'),
  }),
  diagnosis: z.object({
    isHealthy: z.boolean().describe('Whether or not the plant is healthy.'),
    disease: z.string().describe("The name of the disease if the plant is not healthy, otherwise 'None'."),
    confidence: z.number().describe("The confidence level of the diagnosis (0-1)."),
  }),
  recommendation: z.string().describe("A brief recommendation for treatment if a disease is found.")
});
export type DiagnosePlantOutput = z.infer<typeof DiagnosePlantOutputSchema>;

export const LiveVideoAnalysisInputSchema = z.object({
  videoFrames: z
    .array(z.string())
    .describe(
      "A series of image frames from a video, as data URIs that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type LiveVideoAnalysisInput = z.infer<typeof LiveVideoAnalysisInputSchema>;

export const LiveVideoAnalysisOutputSchema = z.object({
  identification: z.object({
    isPlant: z.boolean().describe('Whether or not the input is a plant.'),
    commonName: z.string().describe('The name of the identified plant.'),
    latinName: z.string().describe('The Latin name of the identified plant.'),
  }),
  diagnosis: z.object({
    isHealthy: z.boolean().describe('Whether or not the plant is healthy.'),
    disease: z.string().describe("The name of the disease if the plant is not healthy, otherwise 'None'."),
    confidence: z.number().describe("The confidence level of the diagnosis (0-1)."),
  }),
  recommendation: z.string().describe("A brief recommendation for treatment if a disease is found.")
});
export type LiveVideoAnalysisOutput = z.infer<typeof LiveVideoAnalysisOutputSchema>;

export const AnalyzeLocationInputSchema = z.object({
  state: z.string().describe('The Indian state to be analyzed.'),
  district: z.string().describe('The district within the state to be analyzed.'),
  details: z.array(z.string()).describe('A list of topics to get details about for the location.'),
});
export type AnalyzeLocationInput = z.infer<typeof AnalyzeLocationInputSchema>;

export const AnalysisItemSchema = z.object({
    topic: z.string().describe("The topic of the analysis item (e.g., 'Soil Type')."),
    data: z.object({
        value: z.union([z.string(), z.number()]).describe("The value of the analysis, can be a string or a number."),
        unit: z.string().optional().describe("The unit for numerical values (e.g., '%').")
    }).describe("The structured data for the topic."),
});

export const AnalyzeLocationOutputSchema = z.object({
  analysis: z.array(AnalysisItemSchema).describe('A list of analysis items for the requested topics.'),
  isDrought: z.boolean().describe("Whether the location is currently experiencing a drought."),
});
export type AnalyzeLocationOutput = z.infer<typeof AnalyzeLocationOutputSchema>;

export const CropDetailsInputSchema = z.object({
  cropName: z.string().describe('The name of the crop to analyze.'),
  areaInAcres: z.number().describe('The area of farmland in acres.'),
});
export type CropDetailsInput = z.infer<typeof CropDetailsInputSchema>;

export const CropDetailsOutputSchema = z.object({
  duration: z.string().describe("The approximate duration for the crop to grow, in days or months (e.g., '90-100 days')."),
  waterCapacity: z.string().describe("The water requirement for the crop (e.g., 'High', 'Moderate', 'Low')."),
  estimatedCost: z.string().describe("The estimated cost of cultivation for the given area, in Indian Rupees (e.g., '₹15,000 - ₹20,000')."),
  totalWaterNeeded: z.string().describe("The total estimated water needed for the entire crop duration for the given area (e.g., '4,500 cubic meters')."),
});
export type CropDetailsOutput = z.infer<typeof CropDetailsOutputSchema>;

export const SeasonalDiseaseInputSchema = z.object({
  month: z.string().describe('The month of the year to check for diseases.'),
  cropName: z.string().describe('The name of the crop.'),
});
export type SeasonalDiseaseInput = z.infer<typeof SeasonalDiseaseInputSchema>;

export const DiseaseInfoSchema = z.object({
  diseaseName: z.string().describe("The name of the disease."),
  affectionPercentage: z.number().describe("The likelihood of the crop being affected by this disease during the given month, as a percentage (0-100)."),
});

export const SeasonalDiseaseOutputSchema = z.object({
  diseases: z.array(DiseaseInfoSchema).describe('A list of potential diseases for the specified crop and month.'),
});
export type SeasonalDiseaseOutput = z.infer<typeof SeasonalDiseaseOutputSchema>;

export const DiseaseSolutionInputSchema = z.object({
  diseaseName: z.string().describe('The name of the disease.'),
  cropName: z.string().describe('The name of the affected crop.'),
});
export type DiseaseSolutionInput = z.infer<typeof DiseaseSolutionInputSchema>;

export const CureTimelineStepSchema = z.object({
  stage: z.string().describe("The stage of the recovery process (e.g., 'Day 1-3', 'Week 2')."),
  action: z.string().describe('The action to be taken during this stage.'),
  expectedOutcome: z.string().describe('The expected outcome of the action.'),
});

export const DiseaseSolutionOutputSchema = z.object({
  solution: z.string().describe('A detailed step-by-step guide to cure the disease. If the disease does not affect the crop, this will be empty.'),
  cureTimeline: z.array(CureTimelineStepSchema).describe('A timeline for the cure process, broken down into stages. If the disease does not affect the crop, this will be an empty array.'),
});
export type DiseaseSolutionOutput = z.infer<typeof DiseaseSolutionOutputSchema>;

export const RemedyDetailsInputSchema = z.object({
  remedyName: z.string().describe('The name of the natural remedy.'),
});
export type RemedyDetailsInput = z.infer<typeof RemedyDetailsInputSchema>;

export const RemedyDetailsOutputSchema = z.object({
  description: z.string().describe("A detailed description of the remedy and what it's used for."),
  howToPrepare: z.string().describe("Step-by-step instructions on how to prepare the remedy."),
  howToUse: z.string().describe("Instructions on how and when to apply or use the remedy."),
});
export type RemedyDetailsOutput = z.infer<typeof RemedyDetailsOutputSchema>;

export const GenerateCropTimelineInputSchema = z.object({
  cropName: z.string().describe('The name of the crop.'),
});
export type GenerateCropTimelineInput = z.infer<typeof GenerateCropTimelineInputSchema>;

export const TimelineEventSchema = z.object({
    stage: z.string().describe("The name of the cultivation stage (e.g., 'Sowing', 'Fertilizing')."),
    description: z.string().describe("A concise description of the task for this stage."),
    growthPercentage: z.number().describe("The estimated growth completion percentage at the end of this stage (0-100)."),
});

export const GenerateCropTimelineOutputSchema = z.object({
  timeline: z.array(TimelineEventSchema).describe('A list of general cultivation events or stages.'),
});
export type GenerateCropTimelineOutput = z.infer<typeof GenerateCropTimelineOutputSchema>;

export const PesticideSuggestionInputSchema = z.object({
  cropName: z.string().describe('The name of the crop.'),
});
export type PesticideSuggestionInput = z.infer<typeof PesticideSuggestionInputSchema>;

export const PesticideSuggestionSchema = z.object({
    name: z.string().describe("The name of the suggested pesticide."),
    description: z.string().describe("A brief description of what the pesticide is used for."),
    effectiveness: z.number().describe("The estimated effectiveness of the pesticide as a percentage (0-100)."),
});

export const PesticideSuggestionOutputSchema = z.object({
  suggestions: z.array(PesticideSuggestionSchema).describe('A list of pesticide suggestions.'),
});
export type PesticideSuggestionOutput = z.infer<typeof PesticideSuggestionOutputSchema>;

export const CropSuggestionBySoilInputSchema = z.object({
  soilType: z.string().describe('The type of soil to get crop suggestions for.'),
});
export type CropSuggestionBySoilInput = z.infer<typeof CropSuggestionBySoilInputSchema>;

export const CropSuggestionSchema = z.object({
    cropName: z.string().describe("The name of the suggested crop."),
    bestMonthToPlant: z.string().describe("The best month or season to plant the crop."),
    reason: z.string().describe("A brief reason why this crop is suitable for the soil type."),
});

export const CropSuggestionBySoilOutputSchema = z.object({
  suggestions: z.array(CropSuggestionSchema).describe('A list of crop suggestions for the given soil type.'),
});
export type CropSuggestionBySoilOutput = z.infer<typeof CropSuggestionBySoilOutputSchema>;

export const MonthlyInfoInputSchema = z.object({
  month: z.string().describe('The month to get information for (e.g., "July").'),
});
export type MonthlyInfoInput = z.infer<typeof MonthlyInfoInputSchema>;

export const MonthlyInfoOutputSchema = z.object({
  tamilQuote: z.string().describe("A Tamil quote related to farming or the specified month."),
  suggestedCrops: z.array(z.string()).describe("A list of crops suitable for planting in the given month in India."),
});
export type MonthlyInfoOutput = z.infer<typeof MonthlyInfoOutputSchema>;

export const NaturalRemedySuggestionInputSchema = z.object({
  diseaseName: z.string().describe('The name of the plant disease.'),
});
export type NaturalRemedySuggestionInput = z.infer<typeof NaturalRemedySuggestionInputSchema>;

export const RemedySuggestionSchema = z.object({
    name: z.string().describe("The name of the suggested natural or Siddha remedy."),
    description: z.string().describe("A brief description of the remedy and its use case."),
    effectiveness: z.number().describe("The estimated effectiveness of the remedy as a percentage from 0 to 100."),
});

export const NaturalRemedySuggestionOutputSchema = z.object({
  suggestions: z.array(RemedySuggestionSchema).describe('A list of natural and Siddha remedy suggestions.'),
});
export type NaturalRemedySuggestionOutput = z.infer<typeof NaturalRemedySuggestionOutputSchema>;

export const SoilConditionInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a soil sample, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type SoilConditionInput = z.infer<typeof SoilConditionInputSchema>;

export const SoilConditionOutputSchema = z.object({
  soilType: z.string().describe("The identified type of the soil (e.g., 'Sandy Loam', 'Clay', 'Silt')."),
  texture: z.string().describe("The texture of the soil (e.g., 'Crumbly', 'Fine-grained', 'Coarse')."),
  characteristics: z.array(SoilCharacteristicSchema).describe("A list of key characteristics observed in the soil sample."),
});
export type SoilConditionOutput = z.infer<typeof SoilConditionOutputSchema>;

export const CropRecommendationInputSchema = z.object({
  state: z.string().describe('The state in India.'),
  district: z.string().describe('The district in the state.'),
});
export type CropRecommendationInput = z.infer<typeof CropRecommendationInputSchema>;

export const RecommendationSchema = z.object({
    cropName: z.string().describe("The name of the suggested crop."),
    sowingSeason: z.string().describe("The best season or months to sow the crop (e.g., 'Kharif (June-July)')."),
    reasoning: z.string().describe("A brief explanation of why this crop is suitable for the specified location, considering factors like climate, soil, and water availability."),
});
export type Recommendation = z.infer<typeof RecommendationSchema>;

export const CropRecommendationOutputSchema = z.object({
  recommendations: z.array(RecommendationSchema).describe('A list of crop recommendations for the given location.'),
});
export type CropRecommendationOutput = z.infer<typeof CropRecommendationOutputSchema>;

export const GetNewsForCropAndRegionInputSchema = z.object({
  cropType: z.string().describe('The type of crop.'),
  region: z.string().describe('The region where the crop is being grown.'),
});
export type GetNewsForCropAndRegionInput = z.infer<typeof GetNewsForCropAndRegionInputSchema>;

export const NewsItemSchema = z.object({
    headline: z.string().describe("The headline of the news item."),
    summary: z.string().describe("A brief summary of the news item."),
});

export const GetNewsForCropAndRegionOutputSchema = z.object({
  news: z.array(NewsItemSchema).describe('A list of recent news items related to pests and diseases for the given crop and region.'),
});
export type GetNewsForCropAndRegionOutput = z.infer<typeof GetNewsForCropAndRegionOutputSchema>;

export const CharacteristicReportInputSchema = z.object({
  characteristic: z.string().describe('The name of the soil characteristic.'),
  description: z.string().describe('A brief description of the characteristic.'),
});
export type CharacteristicReportInput = z.infer<typeof CharacteristicReportInputSchema>;

export const CharacteristicReportOutputSchema = z.object({
  potentialProblems: z.string().describe("A detailed explanation of potential problems associated with this characteristic, written in paragraph form."),
  solutions: z.string().describe("A detailed guide on solutions and mitigation strategies, written in paragraph form."),
});
export type CharacteristicReportOutput = z.infer<typeof CharacteristicReportOutputSchema>;

export const MarketFinderInputSchema = z.object({
  state: z.string().describe('The state in India.'),
  district: z.string().describe('The district in the state.'),
  crop: z.string().describe('The crop for which to find markets.'),
});
export type MarketFinderInput = z.infer<typeof MarketFinderInputSchema>;

export const MarketSchema = z.object({
    marketName: z.string().describe("The name of the agricultural market (e.g., 'Coimbatore Central Market')."),
    location: z.string().describe("The city or town where the market is located."),
});
export type Market = z.infer<typeof MarketSchema>;

export const MarketFinderOutputSchema = z.object({
  markets: z.array(MarketSchema).describe('A list of nearby agricultural sales markets.'),
});
export type MarketFinderOutput = z.infer<typeof MarketFinderOutputSchema>;

export const DisorderReportInputSchema = z.object({
  year: z.number().describe('The year for the report.'),
  state: z.string().describe('The state in India.'),
  district: z.string().describe('The district in the state.'),
});
export type DisorderReportInput = z.infer<typeof DisorderReportInputSchema>;

export const DisorderItemSchema = z.object({
    disorderName: z.string().describe("The name of the crop disorder or disease."),
    affectedCrops: z.array(z.string()).describe("A list of crops commonly affected by this disorder."),
    summary: z.string().describe("A brief summary of the disorder's impact and typical conditions."),
});
export type DisorderItem = z.infer<typeof DisorderItemSchema>;

export const DisorderReportOutputSchema = z.object({
  report: z.array(DisorderItemSchema).describe('A list of common crop disorders for the given location and year.'),
});
export type DisorderReportOutput = z.infer<typeof DisorderReportOutputSchema>;

export const GenerateYearlyCropCalendarInputSchema = z.object({
  year: z.number().describe('The year for which to generate the calendar.'),
});
export type GenerateYearlyCropCalendarInput = z.infer<typeof GenerateYearlyCropCalendarInputSchema>;

export const SeasonSchema = z.object({
    seasonName: z.string().describe("The name of the agricultural season (e.g., 'Kharif', 'Rabi', 'Zaid')."),
    months: z.string().describe("The range of months for the season (e.g., 'June - October')."),
    description: z.string().describe("A brief description of the season, such as being the monsoon or winter crop season."),
    suggestedCrops: z.array(z.string()).describe("A list of at least 5-7 suitable crops for this season."),
});

export const GenerateYearlyCropCalendarOutputSchema = z.object({
  seasons: z.array(SeasonSchema).describe('An array of the three main agricultural seasons in India.'),
});
export type GenerateYearlyCropCalendarOutput = z.infer<typeof GenerateYearlyCropCalendarOutputSchema>;

export const SoilGasAnalysisInputSchema = z.object({
  soilName: z.string().describe('The name of the soil to analyze.'),
});
export type SoilGasAnalysisInput = z.infer<typeof SoilGasAnalysisInputSchema>;

export const GasComponentSchema = z.object({
    gasName: z.string().describe("The name of the gas (e.g., 'Nitrogen', 'Oxygen', 'Carbon Dioxide')."),
    percentage: z.number().describe("The typical percentage of this gas in the soil air."),
});
export type GasComponent = z.infer<typeof GasComponentSchema>;

export const SoilGasAnalysisOutputSchema = z.object({
  composition: z.array(GasComponentSchema).describe('A list of gases and their percentage in the soil.'),
});
export type SoilGasAnalysisOutput = z.infer<typeof SoilGasAnalysisOutputSchema>;

export const UndergroundWaterLevelInputSchema = z.object({
  city: z.string().describe('The city for the report.'),
  district: z.string().describe('The district in the state.'),
});
export type UndergroundWaterLevelInput = z.infer<typeof UndergroundWaterLevelInputSchema>;

export const WaterLevelDataSchema = z.object({
    year: z.number().describe("The year for the data point."),
    level: z.number().describe("The average underground water level in meters for that year."),
});
export type WaterLevelData = z.infer<typeof WaterLevelDataSchema>;

export const UndergroundWaterLevelOutputSchema = z.object({
  waterLevels: z.array(WaterLevelDataSchema).describe('A list of water level data points for the last 5 years.'),
});
export type UndergroundWaterLevelOutput = z.infer<typeof UndergroundWaterLevelOutputSchema>;

export const HistoryItemSchema = z.object({
  role: z.enum(['user', 'assistant']),
  text: z.string(),
});

export const VoiceAgentInputSchema = z.object({
  query: z.string().describe('The user\'s query.'),
  history: z.array(HistoryItemSchema).describe('The conversation history.'),
  voice: z.string().optional().describe('The voice to use for the response.'),
});
export type VoiceAgentInput = z.infer<typeof VoiceAgentInputSchema>;

export const VoiceAgentOutputSchema = z.object({
  text: z.string().describe('The agent\'s text response.'),
  audioUrl: z.string().describe('The Data URI of the agent\'s audio response.'),
});
export type VoiceAgentOutput = z.infer<typeof VoiceAgentOutputSchema>;

export const FarmReportInputSchema = z.object({
  crop: z.string().describe("The primary crop for the report."),
  state: z.string().describe("The state in India."),
  district: z.string().describe("The district in the state."),
});
export type FarmReportInput = z.infer<typeof FarmReportInputSchema>;

export const FarmReportOutputSchema = z.object({
  weather: z.object({
    summary: z.string().describe("A brief, human-readable summary of the weather forecast for the next 24 hours."),
  }),
  pestAndDisease: z.object({
    outlook: z.string().describe("A predictive outlook on potential pest and disease risks for the given crop and location."),
  }),
  tasks: z.array(z.string()).describe("A checklist of 3-5 recommended farming tasks for the day."),
  market: z.object({
    snapshot: z.string().describe("A quick snapshot of the local market trend for the specified crop."),
  }),
});
export type FarmReportOutput = z.infer<typeof FarmReportOutputSchema>;

export const KeyMetricSchema = z.object({
  name: z.string().describe("The name of the metric (e.g., 'Vegetation Cover', 'Chlorophyll Content')."),
  value: z.number().describe("The value of the metric, typically a percentage."),
  unit: z.string().describe("The unit of the metric (e.g., '%')."),
});

export const NdviAnalysisInputSchema = z.object({
  cropName: z.string().describe('The name of the crop to analyze.'),
});
export type NdviAnalysisInput = z.infer<typeof NdviAnalysisInputSchema>;

export const NdviAnalysisOutputSchema = z.object({
  ndviScore: z.number().min(-1).max(1).describe("The overall NDVI score for the crop, ranging from -1 to 1."),
  summary: z.string().describe("A detailed summary of the NDVI analysis, explaining what the score means for the crop's health."),
  keyMetrics: z.array(KeyMetricSchema).describe("A list of key metrics derived from the NDVI analysis."),
});
export type NdviAnalysisOutput = z.infer<typeof NdviAnalysisOutputSchema>;

export const CropRotationInputSchema = z.object({
  cropName: z.string().describe('The primary crop to base the rotation on.'),
  soilName: z.string().describe('The type of soil in the field.'),
});
export type CropRotationInput = z.infer<typeof CropRotationInputSchema>;

export const CropInSequenceSchema = z.object({
    crop: z.string().describe("The name of the crop in this step of the rotation."),
    duration: z.number().describe("The duration in months for this crop to be in the field."),
});

export const RotationPlanSchema = z.object({
    planName: z.string().describe("A descriptive name for the rotation plan (e.g., 'Legume-Based Nitrogen Boost')."),
    strategy: z.string().describe("A brief explanation of the strategy behind this rotation plan."),
    cropSequence: z.array(CropInSequenceSchema).describe("An array of crops in the order they should be planted."),
});

export const CropRotationOutputSchema = z.object({
  plans: z.array(RotationPlanSchema).describe('A list of 2-3 distinct crop rotation plans.'),
});
export type CropRotationOutput = z.infer<typeof CropRotationOutputSchema>;

export const HistoricalAreaAnalysisInputSchema = z.object({
  north: z.number().describe("The northern latitude of the bounding box."),
  south: z.number().describe("The southern latitude of the bounding box."),
  east: z.number().describe("The eastern longitude of the bounding box."),
  west: z.number().describe("The western longitude of the bounding box."),
});
export type HistoricalAreaAnalysisInput = z.infer<typeof HistoricalAreaAnalysisInputSchema>;

export const TemperatureDataSchema = z.object({
  year: z.number(),
  avgTemp: z.number().describe("Average yearly temperature in Celsius."),
});

export const HistoricalWaterLevelDataSchema = z.object({
  year: z.number(),
  level: z.number().describe("Underground water level in meters below ground."),
});

export const WeatherEventSchema = z.object({
  year: z.number(),
  event: z.string().describe("Type of significant weather event (e.g., 'Drought', 'Flood', 'Heatwave')."),
  summary: z.string().describe("A brief summary of the event's impact on the area."),
});

export const HistoricalAreaAnalysisOutputSchema = z.object({
  temperatureData: z.array(TemperatureDataSchema).describe("A 10-year history of average annual temperatures."),
  waterLevelData: z.array(HistoricalWaterLevelDataSchema).describe("A 10-year history of underground water levels."),
  weatherEvents: z.array(WeatherEventSchema).describe("A list of significant weather events over the last 10 years."),
});
export type HistoricalAreaAnalysisOutput = z.infer<typeof HistoricalAreaAnalysisOutputSchema>;

export const CropPriceAnalysisInputSchema = z.object({
  cropName: z.string().describe('The name of the crop.'),
  district: z.string().describe('The district for the market price context.'),
  state: z.string().describe('The state for the market price context.'),
});
export type CropPriceAnalysisInput = z.infer<typeof CropPriceAnalysisInputSchema>;

export const PriceHistorySchema = z.object({
    year: z.number().describe("The year of the historical price data."),
    price: z.number().describe("The average price per ton in INR for that year."),
});

export const CropPriceAnalysisOutputSchema = z.object({
  currentPricePerTon: z.string().describe("The simulated current market price per ton in INR (e.g., '₹5,500')."),
  priceHistory: z.array(PriceHistorySchema).describe("A list of simulated average prices for the last 5 years."),
  priceTrend: z.enum(['upward', 'downward', 'stable']).describe("The general price trend over the last few years."),
});
export type CropPriceAnalysisOutput = z.infer<typeof CropPriceAnalysisOutputSchema>;

export const MixedCropSuggestionInputSchema = z.object({
  primaryCrop: z.string().describe('The main crop the farmer is planting.'),
  state: z.string().describe('The state in India.'),
  district: z.string().describe('The district in the state.'),
});
export type MixedCropSuggestionInput = z.infer<typeof MixedCropSuggestionInputSchema>;

export const MixedCropAnalysisSchema = z.object({
  yieldIncreasePercentage: z.number().describe("The estimated percentage increase in yield for the primary crop."),
  costIncreasePercentage: z.number().describe("The estimated percentage increase in cultivation costs."),
  pestReductionBenefit: z.number().min(0).max(10).describe("A score from 0-10 representing the benefit of pest reduction."),
  soilHealthBenefit: z.number().min(0).max(10).describe("A score from 0-10 representing the benefit to soil health."),
  summary: z.string().describe("A brief summary of the cost-benefit analysis."),
});

export const MixedCropSuggestionSchema = z.object({
    companionCrop: z.string().describe("The name of the suggested companion crop."),
    reasoning: z.string().describe("The reason why this combination is beneficial."),
    analysis: MixedCropAnalysisSchema.describe("A cost-benefit analysis of the mixed cropping suggestion."),
});

export const MixedCropSuggestionOutputSchema = z.object({
  suggestions: z.array(MixedCropSuggestionSchema).describe('A list of mixed crop suggestions.'),
});
export type MixedCropSuggestionOutput = z.infer<typeof MixedCropSuggestionOutputSchema>;


// Form Schemas (for client-side validation)
export const pestSchema = PestDiseasePredictionInputSchema.omit({ sentinelData: true });
export const simulatorSchema = ForecastCropOutcomeInputSchema.extend({ acres: z.coerce.number().min(0.1, "Acres must be a positive number.") });
export const imageAnalysisSchema = AnalyzeImageryInputSchema.omit({ sentinelData: true });
export const locationAnalysisSchema = AnalyzeLocationInputSchema;
export const seasonalDiseaseSchema = SeasonalDiseaseInputSchema;
export const diseaseSolutionSchema = DiseaseSolutionInputSchema;
export const timelineSchema = GenerateCropTimelineInputSchema;
export const pesticideSuggestionSchema = PesticideSuggestionInputSchema.extend({
    cropName: z.string().min(3, "Crop name must be at least 3 characters."),
});
export const cropSuggestionBySoilSchema = CropSuggestionBySoilInputSchema;
export const monthlyInfoSchema = MonthlyInfoInputSchema;
export const naturalRemedySuggestionSchema = NaturalRemedySuggestionInputSchema;
export const cropRecommendationSchema = CropRecommendationInputSchema;
export const newsSchema = GetNewsForCropAndRegionInputSchema;
export const marketFinderSchema = MarketFinderInputSchema;
export const marketAnalysisSchema = z.object({
    cropName: z.string().min(3, "Crop name must be at least 3 characters."),
    state: z.string().min(1, "State is required."),
    district: z.string().min(1, "District is required."),
    acres: z.coerce.number().min(0.1, "Acres must be a positive number."),
});
export const disorderReportSchema = DisorderReportInputSchema.extend({
    year: z.coerce.number().min(1900, "Year must be after 1900."),
});
export const soilGasAnalysisSchema = SoilGasAnalysisInputSchema;
export const sensorDataSchema = SensorDataInputSchema;
export const waterLevelSchema = UndergroundWaterLevelInputSchema;
export const farmReportSchema = FarmReportInputSchema;
export const ndviAnalysisSchema = NdviAnalysisInputSchema.extend({
    cropName: z.string().min(3, "Crop name must be at least 3 characters."),
});
export const cropRotationSchema = CropRotationInputSchema;
export const historicalAreaAnalysisSchema = HistoricalAreaAnalysisInputSchema;
export const mixedCropSuggestionFormSchema = z.object({
  primaryCrop: z.string().min(3, "Primary crop name must be at least 3 characters."),
  state: z.string().min(1, "State is required."),
  district: z.string().min(1, "District is required."),
});


// State types for useActionState
export type PestState = {
  message?: string;
  result?: PestDiseasePredictionOutput;
  errors?: z.ZodError<z.infer<typeof pestSchema>>['formErrors']['fieldErrors'];
};

export type SimulatorState = {
  message?: string;
  result?: ForecastCropOutcomeOutput;
  errors?: z.ZodError<z.infer<typeof simulatorSchema>>['formErrors']['fieldErrors'];
};

export type ImageAnalysisState = {
    message?: string;
    result?: AnalyzeImageryOutput;
    errors?: z.ZodError<z.infer<typeof imageAnalysisSchema>>['formErrors']['fieldErrors'];
};

export type LocationAnalysisState = {
    message?: string;
    result?: AnalyzeLocationOutput;
    errors?: z.ZodError<z.infer<typeof locationAnalysisSchema>>['formErrors']['fieldErrors'];
};

export type SeasonalDiseaseState = {
    message?: string;
    result?: SeasonalDiseaseOutput;
    errors?: z.ZodError<z.infer<typeof seasonalDiseaseSchema>>['formErrors']['fieldErrors'];
};

export type DiseaseSolutionState = {
    message?: string;
    result?: DiseaseSolutionOutput;
    errors?: z.ZodError<z.infer<typeof diseaseSolutionSchema>>['formErrors']['fieldErrors'];
};

export type TimelineState = {
    message?: string;
    result?: GenerateCropTimelineOutput;
    errors?: z.ZodError<z.infer<typeof timelineSchema>>['formErrors']['fieldErrors'];
}

export type PesticideState = {
    message?: string;
    result?: PesticideSuggestionOutput;
    errors?: z.ZodError<z.infer<typeof pesticideSuggestionSchema>>['formErrors']['fieldErrors'];
}

export type CropSuggestionState = {
    message?: string;
    result?: CropSuggestionBySoilOutput;
    errors?: z.ZodError<z.infer<typeof cropSuggestionBySoilSchema>>['formErrors']['fieldErrors'];
};

export type MonthlyInfoState = {
    message?: string;
    result?: MonthlyInfoOutput;
    errors?: z.ZodError<z.infer<typeof monthlyInfoSchema>>['formErrors']['fieldErrors'];
};

export type NaturalRemedyState = {
    message?: string;
    result?: NaturalRemedySuggestionOutput;
    errors?: z.ZodError<z.infer<typeof naturalRemedySuggestionSchema>>['formErrors']['fieldErrors'];
}

export type CropRecommendationState = {
    message?: string;
    result?: CropRecommendationOutput;
    errors?: z.ZodError<z.infer<typeof cropRecommendationSchema>>['formErrors']['fieldErrors'];
};

export type NewsState = {
  message?: string;
  result?: GetNewsForCropAndRegionOutput;
  errors?: z.ZodError<z.infer<typeof newsSchema>>['formErrors']['fieldErrors'];
};

export type PlantDiagnosisState = {
  message?: string;
  result?: DiagnosePlantOutput;
  errors?: { plantImage?: string[] };
};

export type SoilConditionState = {
    message?: string;
    result?: SoilConditionOutput;
    errors?: { soilImage?: string[] };
};

export type MarketFinderState = {
    message?: string;
    result?: MarketFinderOutput;
    errors?: z.ZodError<z.infer<typeof marketFinderSchema>>['formErrors']['fieldErrors'];
};

export type MarketAnalysisState = {
    message?: string;
    result?: {
        markets: MarketFinderOutput;
        prices: CropPriceAnalysisOutput;
        details: CropDetailsOutput;
    };
    errors?: z.ZodError<z.infer<typeof marketAnalysisSchema>>['formErrors']['fieldErrors'];
};

export type DisorderReportState = {
    message?: string;
    result?: DisorderReportOutput;
    errors?: z.ZodError<z.infer<typeof disorderReportSchema>>['formErrors']['fieldErrors'];
};

export type SoilGasAnalysisState = {
    message?: string;
    result?: SoilGasAnalysisOutput;
    errors?: z.ZodError<z.infer<typeof soilGasAnalysisSchema>>['formErrors']['fieldErrors'];
};

export type SensorDataState = {
    message?: string;
    result?: SensorDataOutput;
    errors?: z.ZodError<z.infer<typeof sensorDataSchema>>['formErrors']['fieldErrors'];
};

export type WaterLevelState = {
    message?: string;
    result?: UndergroundWaterLevelOutput;
    errors?: z.ZodError<z.infer<typeof waterLevelSchema>>['formErrors']['fieldErrors'];
};

export type FarmReportState = {
    message?: string;
    result?: FarmReportOutput;
    errors?: z.ZodError<z.infer<typeof farmReportSchema>>['formErrors']['fieldErrors'];
};

export type NdviAnalysisState = {
    message?: string;
    result?: NdviAnalysisOutput;
    errors?: z.ZodError<z.infer<typeof ndviAnalysisSchema>>['formErrors']['fieldErrors'];
};

export type TamilNaduData = {
    envData: EnvironmentalDataOutput;
    sensorData: SensorDataOutput;
};

export type CropRotationState = {
    message?: string;
    result?: CropRotationOutput;
    errors?: z.ZodError<z.infer<typeof cropRotationSchema>>['formErrors']['fieldErrors'];
};

export type HistoricalAreaAnalysisState = {
    message?: string;
    result?: HistoricalAreaAnalysisOutput;
    errors?: z.ZodError<z.infer<typeof historicalAreaAnalysisSchema>>['formErrors']['fieldErrors'];
};

export type MixedCropSuggestionState = {
    primaryCrop?: string;
    message?: string;
    result?: MixedCropSuggestionOutput;
    errors?: z.ZodError<z.infer<typeof mixedCropSuggestionFormSchema>>['formErrors']['fieldErrors'];
};

    
