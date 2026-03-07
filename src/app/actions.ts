
'use server';

import { forecastCropOutcome, type ForecastCropOutcomeInput } from '@/ai/flows/crop-outcome-forecasting';
import { predictPestDiseaseRisk, type PestDiseasePredictionInput } from '@/ai/flows/pest-disease-prediction';
import { analyzeImagery, type AnalyzeImageryInput } from '@/ai/flows/image-analysis-flow';
import { diagnosePlant, type DiagnosePlantInput } from '@/ai/flows/diagnose-plant-flow';
import { liveVideoAnalysis, type LiveVideoAnalysisInput } from '@/ai/flows/live-video-analysis-flow';
import { analyzeLocation, type AnalyzeLocationInput } from '@/ai/flows/location-analysis-flow';
import { getCropDetails, type CropDetailsInput } from '@/ai/flows/crop-details-flow';
import { getSeasonalDiseaseInfo, type SeasonalDiseaseInput } from '@/ai/flows/seasonal-disease-flow';
import { getDiseaseSolution, type DiseaseSolutionInput } from '@/ai/flows/disease-solution-flow';
import { getRemedyDetails, type RemedyDetailsInput } from '@/ai/flows/remedy-details-flow';
import { generateCropTimeline, type GenerateCropTimelineInput } from '@/ai/flows/crop-timeline-flow';
import { suggestPesticides, type PesticideSuggestionInput } from '@/ai/flows/pesticide-suggestion-flow';
import { suggestCropsBySoil, type CropSuggestionBySoilInput } from '@/ai/flows/crop-suggestion-by-soil-flow';
import { getMonthlyInfo, type MonthlyInfoInput } from '@/ai/flows/monthly-info-flow';
import { suggestNaturalRemedies, type NaturalRemedySuggestionInput } from '@/ai/flows/natural-remedy-suggestion-flow';
import { analyzeSoilCondition, type SoilConditionInput } from '@/ai/flows/soil-condition-flow';
import { recommendCropsByLocation, type CropRecommendationInput } from '@/ai/flows/crop-recommendation-flow';
import { getNewsForCropAndRegion, type GetNewsForCropAndRegionInput } from '@/ai/flows/crop-news-flow';
import { getDetailedCharacteristicReport, type CharacteristicReportInput } from '@/ai/flows/characteristic-report-flow';
import { findNearbyMarkets, type MarketFinderInput } from '@/ai/flows/market-finder-flow';
import { getDisorderReport, type DisorderReportInput } from '@/ai/flows/disorder-report-flow';
import { generateYearlyCropCalendar, type GenerateYearlyCropCalendarInput, type GenerateYearlyCropCalendarOutput } from '@/ai/flows/yearly-crop-calendar-flow';
import { getSoilGasComposition, type SoilGasAnalysisInput } from '@/ai/flows/soil-gas-analysis-flow';
import { getSensorData, type SensorDataInput } from '@/ai/flows/sensor-data-flow';
import { getUndergroundWaterLevel, type UndergroundWaterLevelInput } from '@/ai/flows/water-level-flow';
import { generateFarmReport, type FarmReportInput } from '@/ai/flows/farm-report-flow';
import { getNdviAnalysisForCrop, type NdviAnalysisInput } from '@/ai/flows/crop-ndvi-analysis-flow';
import { generateCropRotationPlan, type CropRotationInput } from '@/ai/flows/crop-rotation-flow';
import { getEnvironmentalData } from '@/ai/flows/environmental-data-flow';
import { voiceAgentFlow as voiceAgentFlowInternal, type VoiceAgentInput } from '@/ai/flows/voice-agent-flow';
import { getHistoricalAreaAnalysis, type HistoricalAreaAnalysisInput } from '@/ai/flows/historical-area-analysis-flow';
import { getCropPriceAnalysis } from '@/ai/flows/crop-price-analysis-flow';
import { suggestMixedCrops, type MixedCropSuggestionInput } from '@/ai/flows/mixed-crop-suggestion-flow';
import {
    type CharacteristicReportOutput,
    type CropDetailsOutput,
    type CropRecommendationOutput,
    type CropRotationOutput,
    type CropSuggestionBySoilOutput,
    type DiagnosePlantOutput,
    type DisorderReportOutput,
    type DiseaseSolutionOutput,
    type FarmReportOutput,
    type ForecastCropOutcomeOutput,
    type GetNewsForCropAndRegionOutput,
    type LiveVideoAnalysisOutput,
    type MarketFinderOutput,
    type MonthlyInfoOutput,
    type NaturalRemedySuggestionOutput,
    type NdviAnalysisOutput,
    type PestDiseasePredictionOutput,
    type PesticideSuggestionOutput,
    type PlantDiagnosisState,
    type RemedyDetailsOutput,
    type SeasonalDiseaseOutput,
    type SoilConditionOutput,
    type SoilGasAnalysisOutput,
    type TamilNaduData,
    type TimelineState,
    type VoiceAgentOutput,
    type WaterLevelState,
    disorderReportSchema,
    farmReportSchema,
    imageAnalysisSchema,
    locationAnalysisSchema,
    marketFinderSchema,
    monthlyInfoSchema,
    naturalRemedySuggestionSchema,
    newsSchema,
    pestSchema,
    pesticideSuggestionSchema,
    seasonalDiseaseSchema,
    sensorDataSchema,
    simulatorSchema,
    soilGasAnalysisSchema,
    timelineSchema,
    waterLevelSchema,
    type PestState,
    type SimulatorState,
    type ImageAnalysisState,
    type LocationAnalysisState,
    type SeasonalDiseaseState,
    diseaseSolutionSchema,
    type PesticideState,
    type CropSuggestionState,
    type MonthlyInfoState,
    type NaturalRemedyState,
    type CropRecommendationState,
    type NewsState,
    type SoilConditionState,
    type DisorderReportState,
    type SoilGasAnalysisState,
    type SensorDataState,
    type CropRotationState,
    cropSuggestionBySoilSchema,
    cropRecommendationSchema,
    ndviAnalysisSchema,
    cropRotationSchema,
    type HistoricalAreaAnalysisState,
    historicalAreaAnalysisSchema,
    marketAnalysisSchema,
    type MarketAnalysisState,
    type CropPriceAnalysisInput,
    type CropPriceAnalysisOutput,
    type MixedCropSuggestionState,
    mixedCropSuggestionFormSchema,
    type MixedCropSuggestionOutput,
    type EnvironmentalDataOutput,
    type SensorDataOutput,
} from './definitions';

const PLACEHOLDER_AUDIO_DATA_URI = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=";

// Presentation Mode: Return mock data instantly for a smooth demo experience.

export async function handlePestPrediction(
  prevState: PestState,
  formData: FormData
): Promise<PestState> {
  const validatedFields = pestSchema.safeParse({
    cropType: formData.get('cropType'),
    region: formData.get('region'),
    historicalData: formData.get('historicalData'),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Validation failed. Please check the fields.',
    };
  }
  const mockResult: PestDiseasePredictionOutput = {
    riskAssessment: 'Moderate',
    recommendations: 'Conditions are favorable for aphid activity. Scout fields regularly, especially near the edges. Consider applying neem oil as a preventive measure.',
    confidenceLevel: 0.85,
  };
  return { message: 'Displaying high-quality sample prediction.', result: mockResult };
}

export async function handleOutcomeForecast(
  prevState: SimulatorState,
  formData: FormData
): Promise<SimulatorState> {
    const validatedFields = simulatorSchema.safeParse({
        cropName: formData.get('cropName'),
        state: formData.get('state'),
        district: formData.get('district'),
        acres: formData.get('acres'),
    });

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Validation failed. Please check the fields.',
        };
    }
    const mockResult: ForecastCropOutcomeOutput = {
        location: { latitude: 11.0168, longitude: 76.9558 },
        envData: {
            city: validatedFields.data.district,
            state: validatedFields.data.state,
            temperature: 32,
            humidity: 65,
            waterAvailability: 75,
            soilQuality: 85,
            solarIntensity: 90,
        },
        sensorData: {
            airQuality: [{ name: 'AQI', value: 55, unit: "" }, { name: 'PM2.5', value: 25, unit: "µg/m³" }, { name: 'Oxygen', value: 20.9, unit: "%" }],
            waterQuality: [{ name: 'pH', value: 7.2, unit: '' }, { name: 'Turbidity', value: 5, unit: 'NTU' }],
            soilNutrients: [{ name: 'Nitrogen', value: 135, unit: 'kg/ha' }, { name: 'Phosphorus', value: 45, unit: 'kg/ha' }],
        },
        forecast: {
            predictedYield: '4.5 tons/acre',
            yieldPotential: 92,
            growthStage: 'Harvest-Ready',
            recommendations: [
                'Maintain consistent irrigation schedule during the final growth phase.',
                'Monitor for late-stage pests and apply targeted treatments if necessary.',
                'Prepare for harvest and ensure proper storage facilities are ready.'
            ],
            confidence: 0.95
        }
    };
    return { message: 'Displaying high-quality sample forecast.', result: mockResult };
}


export async function handleImageAnalysis(
    prevState: ImageAnalysisState,
    formData: FormData
): Promise<ImageAnalysisState> {
    const validatedFields = imageAnalysisSchema.safeParse({
        region: formData.get('region'),
        vegetationIndex: formData.get('vegetationIndex'),
    });

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Validation failed.',
        };
    }

    const mockResult: AnalyzeImageryOutput = {
        analysisSummary: `The ${validatedFields.data.vegetationIndex} analysis for the ${validatedFields.data.region} region shows generally healthy vegetation with some areas of minor stress, possibly due to variations in water availability.`,
        keyMetrics: { 'Soil Disease': 'Low Risk', 'Soil Temperature': '29°C', 'Humidity': '68%' },
        recommendations: 'Investigate areas with lower index values for potential irrigation issues. Continue standard nutrient management. Scout for pests in stressed zones.'
    };
    return { message: 'Displaying high-quality sample analysis.', result: mockResult };
}

const imageToDataUri = async (file: File): Promise<string> => {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  return `data:${file.type};base64,${buffer.toString('base64')}`;
};


export async function handleLiveDiagnosis(
  frames: string[]
): Promise<LiveVideoAnalysisOutput> {
  const mockResult: LiveVideoAnalysisOutput = {
      identification: { isPlant: true, commonName: 'Chilli Plant', latinName: 'Capsicum annuum' },
      diagnosis: { isHealthy: false, disease: 'Leaf Curl Virus', confidence: 0.91 },
      recommendation: 'Remove and destroy affected plants. Control vector insects like whiteflies using yellow sticky traps or insecticidal soap.'
  };
  return mockResult;
}

export async function handleLocationAnalysis(
    prevState: LocationAnalysisState,
    formData: FormData
): Promise<LocationAnalysisState> {
    const validatedFields = locationAnalysisSchema.safeParse({
        state: formData.get('state'),
        district: formData.get('district'),
        details: formData.getAll('details'),
    });

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Validation failed. Please check the fields.',
        };
    }

    const mockResult: AnalyzeLocationOutput = {
        analysis: validatedFields.data.details.map(detail => {
            if (detail === 'Soil Type') return { topic: 'Soil Type', data: { value: 'Red Loam' }};
            if (detail === 'Humidity') return { topic: 'Humidity', data: { value: 72, unit: '%' }};
            if (detail === 'Moisture') return { topic: 'Moisture', data: { value: 65, unit: '%' }};
            if (detail === 'Nutrient Levels') return { topic: 'Nutrient Levels', data: { value: 'N: Med, P: High, K: Med' }};
            return { topic: detail, data: { value: 'N/A' }};
        }),
        isDrought: false,
    };
    return { message: 'Displaying high-quality sample analysis.', result: mockResult };
}

export async function handleGetCropDetails(
    input: CropDetailsInput
  ): Promise<CropDetailsOutput> {
    const mockResult: CropDetailsOutput = {
        duration: '110-120 days',
        waterCapacity: 'Moderate',
        estimatedCost: `₹${(15000 * input.areaInAcres).toLocaleString('en-IN')} - ₹${(18000 * input.areaInAcres).toLocaleString('en-IN')}`,
        totalWaterNeeded: `~${(6000 * input.areaInAcres).toLocaleString('en-IN')} cubic meters`
    };
    return mockResult;
  }

export async function handleSeasonalDiseasePrediction(
    prevState: SeasonalDiseaseState,
    formData: FormData
): Promise<SeasonalDiseaseState> {
    const validatedFields = seasonalDiseaseSchema.safeParse({
        month: formData.get('month'),
        cropName: formData.get('cropName'),
    });

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Validation failed. Please check the fields.',
        };
    }

    const mockResult: SeasonalDiseaseOutput = {
        diseases: [
            { diseaseName: 'Powdery Mildew', affectionPercentage: 65 },
            { diseaseName: 'Downy Mildew', affectionPercentage: 45 },
            { diseaseName: 'Rust', affectionPercentage: 30 },
        ]
    };
    return { message: 'Displaying high-quality sample prediction.', result: mockResult };
}

export async function handleDiseaseSolution(
    prevState: DiseaseSolutionState,
    formData: FormData
): Promise<DiseaseSolutionState> {
    const validatedFields = diseaseSolutionSchema.safeParse({
        diseaseName: formData.get('diseaseName'),
        cropName: formData.get('cropName'),
    });

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Validation failed. Please check the fields.',
        };
    }

    const mockResult: DiseaseSolutionOutput = {
        solution: 'A comprehensive solution involves using a sulfur-based fungicide, improving air circulation through pruning, and ensuring watering is done at the base of the plant to keep leaves dry. Organic options include spraying with a solution of baking soda or milk.',
        cureTimeline: [
            { stage: 'Day 1-3', action: 'Apply first round of sulfur fungicide.', expectedOutcome: 'Spread of white patches should halt.'},
            { stage: 'Week 1', action: 'Prune affected leaves and improve air flow.', expectedOutcome: 'Visible reduction in powdery mildew on new growth.'},
            { stage: 'Week 2', action: 'Apply a second round of fungicide if needed.', expectedOutcome: 'Plant should show significant signs of recovery.'},
        ]
    };
    return { message: 'Displaying high-quality sample solution.', result: mockResult };
}

export async function handleGetRemedyDetails(
    input: RemedyDetailsInput
): Promise<RemedyDetailsOutput> {
    const mockResult: RemedyDetailsOutput = {
        description: `A detailed description for ${input.remedyName} would go here, explaining its origins and primary uses against common pests and diseases.`,
        howToPrepare: `Step-by-step preparation instructions for ${input.remedyName}, including ingredients and measurements. For example: Mix 10ml of the active ingredient with 1 liter of water.`,
        howToUse: `Clear usage instructions, including application frequency (e.g., spray every 7 days) and any necessary precautions to take.`
    };
    return mockResult;
}
    
export async function handleGenerateTimeline(
    prevState: TimelineState,
    formData: FormData
): Promise<TimelineState> {
    const rawData = {
        cropName: formData.get('cropName'),
    };

    const validatedFields = timelineSchema.safeParse(rawData);

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Validation failed. Please check the fields.',
        };
    }

    const mockResult: GenerateCropTimelineOutput = {
        timeline: [
            { stage: 'Land Prep', description: 'Plough the land and apply basal fertilizer.', growthPercentage: 0 },
            { stage: 'Sowing', description: 'Sow seeds at the recommended depth and spacing.', growthPercentage: 5 },
            { stage: 'Germination', description: 'Ensure adequate moisture for seed germination.', growthPercentage: 10 },
            { stage: 'Vegetative', description: 'Apply nitrogen fertilizer and manage weeds.', growthPercentage: 40 },
            { stage: 'Flowering', description: 'Ensure proper pollination and manage pests.', growthPercentage: 60 },
            { stage: 'Fruiting', description: 'Provide support if needed and ensure consistent watering.', growthPercentage: 85 },
            { stage: 'Harvesting', description: 'Harvest when the crop reaches full maturity.', growthPercentage: 100 },
        ]
    };
    return { message: 'Displaying high-quality sample timeline.', result: mockResult };
}

export async function handlePesticideSuggestion(
    prevState: PesticideState,
    formData: FormData
): Promise<PesticideState> {
    const rawData = {
        cropName: formData.get('pesticideCropName'),
    };

    const validatedFields = pesticideSuggestionSchema.safeParse(rawData);

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Validation failed. Please check the fields.',
        };
    }

    const mockResult: PesticideSuggestionOutput = {
        suggestions: [
            { name: 'Imidacloprid', description: 'Targets sucking pests like aphids and jassids.', effectiveness: 90 },
            { name: 'Chlorpyrifos', description: 'Effective against a broad range of chewing and sucking pests.', effectiveness: 85 },
            { name: 'Mancozeb', description: 'A broad-spectrum fungicide.', effectiveness: 88 },
            { name: 'Lambda-Cyhalothrin', description: 'Controls a wide variety of insect pests.', effectiveness: 92 },
        ]
    };
    return { message: 'Displaying high-quality sample suggestions.', result: mockResult };
}

export async function handleCropSuggestion(
    prevState: CropSuggestionState,
    formData: FormData
): Promise<CropSuggestionState> {
    const validatedFields = cropSuggestionBySoilSchema.safeParse({
        soilType: formData.get('soilType'),
    });

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Validation failed. Please check the fields.',
        };
    }

    const mockResult: CropSuggestionBySoilOutput = {
        suggestions: [
            { cropName: 'Groundnut', bestMonthToPlant: 'June-July', reason: 'Well-drained soil is ideal for pod development.' },
            { cropName: 'Cotton', bestMonthToPlant: 'May-June', reason: 'Thrives in soil with good moisture retention.'},
            { cropName: 'Sorghum', bestMonthToPlant: 'June-July', reason: 'Drought tolerant and adapts well to this soil.' },
        ]
    };
    return { message: 'Displaying high-quality sample suggestions.', result: mockResult };
}

export async function handleMonthlyInfo(
    prevState: MonthlyInfoState,
    formData: FormData
): Promise<MonthlyInfoState> {
    const validatedFields = monthlyInfoSchema.safeParse({
        month: formData.get('month'),
    });

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Validation failed. Please check the field.',
        };
    }

    const mockResult: MonthlyInfoOutput = {
        tamilQuote: 'தை பிறந்தால் வழி பிறக்கும்.',
        suggestedCrops: ['Sugarcane', 'Cotton', 'Groundnut', 'Maize', 'Millet'],
    };
    return { message: 'Displaying high-quality sample information.', result: mockResult };
}

export async function handleNaturalRemedySuggestion(
    prevState: NaturalRemedyState,
    formData: FormData
): Promise<NaturalRemedyState> {
    const rawData = {
        diseaseName: formData.get('diseaseName'),
    };

    const validatedFields = naturalRemedySuggestionSchema.safeParse(rawData);

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Validation failed. Please check the fields.',
        };
    }

    const mockResult: NaturalRemedySuggestionOutput = {
        suggestions: [
            { name: 'Neem Oil Spray', description: 'Effective against a wide range of pests.', effectiveness: 85 },
            { name: 'Ginger-Garlic Extract', description: 'A natural fungicide and bactericide.', effectiveness: 75 },
            { name: 'Panchagavya', description: 'Promotes growth and increases immunity.', effectiveness: 90 },
        ]
    };
    return { message: 'Displaying high-quality sample remedies.', result: mockResult };
}

export async function handleCropRecommendation(
    prevState: CropRecommendationState,
    formData: FormData
): Promise<CropRecommendationState> {
    const validatedFields = cropRecommendationSchema.safeParse({
        state: formData.get('state'),
        district: formData.get('district'),
    });

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Validation failed. Please check the fields.',
        };
    }

    const mockResult: CropRecommendationOutput = {
        recommendations: [
            {
                cropName: 'Cotton',
                sowingSeason: 'Kharif (June-July)',
                reasoning: `Well-suited for the black soil and semi-arid climate of the ${validatedFields.data.district} region. It has high market demand and good government support.`,
            },
            {
                cropName: 'Sugarcane',
                sowingSeason: 'January-March',
                reasoning: 'Requires significant water but offers high returns. The soil type here provides excellent nutrient retention for this long-duration crop.',
            },
            {
                cropName: 'Turmeric',
                sowingSeason: 'May-June',
                reasoning: `Thrives in the local loamy soil of ${validatedFields.data.district}. It is a valuable cash crop with strong demand in both domestic and international markets.`,
            },
             {
                cropName: 'Maize',
                sowingSeason: 'Kharif (June-July)',
                reasoning: 'A versatile crop that adapts well to the climate of this region. It has a shorter duration and is used for both food and animal feed.',
            },
        ],
    };
    return { message: 'Displaying high-quality sample recommendations.', result: mockResult };
}

export async function handleNewsForCropAndRegion(
  prevState: NewsState,
  formData: FormData
): Promise<NewsState> {
  const validatedFields = newsSchema.safeParse({
    cropType: formData.get('cropType'),
    region: formData.get('region'),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Validation failed. Please check the fields.',
    };
  }

    const mockResult: GetNewsForCropAndRegionOutput = {
        news: [
            { headline: `Yellow Stem Borer Infestation in ${validatedFields.data.region} ${validatedFields.data.cropType} Fields`, summary: `Local farmers have reported a significant increase in Yellow Stem Borer activity in the latest ${validatedFields.data.cropType} crop.`},
            { headline: `Early Signs of Leaf Blight Detected in ${validatedFields.data.region}`, summary: 'Agricultural officers advise immediate scouting and preventive measures for Leaf Blight.'},
        ]
    };
    return { message: 'Displaying high-quality sample news.', result: mockResult };
}

export async function handlePlantDiagnosis(
  prevState: PlantDiagnosisState,
  formData: FormData
): Promise<PlantDiagnosisState> {
  const imageFile = formData.get('plantImage') as File;

  if (!imageFile || imageFile.size === 0) {
    return {
      message: 'Please upload an image of the plant.',
      errors: { plantImage: ['Image is required.'] },
    };
  }

    const isHealthy = Math.random() > 0.5;
    const mockResult: DiagnosePlantOutput = isHealthy ? {
        identification: { isPlant: true, commonName: 'Healthy Rice Paddy', latinName: 'Oryza sativa' },
        diagnosis: { isHealthy: true, disease: 'None', confidence: 0.98 },
        recommendation: 'The plant appears healthy. Continue standard monitoring and care.'
    } : {
        identification: { isPlant: true, commonName: 'Tomato Plant', latinName: 'Solanum lycopersicum' },
        diagnosis: { isHealthy: false, disease: 'Early Blight', confidence: 0.88 },
        recommendation: 'Apply a copper-based fungicide. Ensure good air circulation by pruning lower leaves. Avoid overhead watering.'
    };
    return { message: 'Displaying high-quality sample diagnosis.', result: mockResult };
}

export async function handleSoilConditionAnalysis(
  prevState: SoilConditionState,
  formData: FormData
): Promise<SoilConditionState> {
  const imageFile = formData.get('soilImage') as File;

  if (!imageFile || imageFile.size === 0) {
    return {
      message: 'Please upload an image of the soil.',
      errors: { soilImage: ['An image is required to analyze the soil.'] },
    };
  }

    const mockResult: SoilConditionOutput = {
        soilType: 'Red Loam',
        texture: 'Fine and slightly crumbly',
        characteristics: [
            { characteristic: 'Good Drainage', description: 'Allows water to pass through, preventing waterlogging.', isPositive: true },
            { characteristic: 'Rich in Iron', description: 'Gives the soil its red color, good for many crops.', isPositive: true },
            { characteristic: 'Slightly Acidic pH', description: 'Suitable for a wide variety of plants that prefer acidic conditions.', isPositive: true },
            { characteristic: 'Low Organic Matter', description: 'May require compost or manure to improve fertility.', isPositive: false },
        ]
    };
    return { message: 'Displaying high-quality sample analysis.', result: mockResult };
}
    
export async function handleGetCharacteristicReport(
    input: CharacteristicReportInput
): Promise<CharacteristicReportOutput> {
    const mockResult: CharacteristicReportOutput = {
        potentialProblems: `Having a characteristic like '${input.characteristic}' can lead to several issues such as poor nutrient retention, waterlogging, or excessive drainage, which can negatively impact crop health.`,
        solutions: `To mitigate these problems, you can add organic matter like compost to improve soil structure, use specific tilling techniques to enhance aeration, or choose crops that are well-adapted to these conditions.`
    };
    return mockResult;
}

export async function handleMarketFinder(
    prevState: MarketFinderState,
    formData: FormData
): Promise<MarketFinderState> {
    const validatedFields = marketFinderSchema.safeParse({
        state: formData.get('state'),
        district: formData.get('district'),
        crop: formData.get('crop'),
    });

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Validation failed. Please check the fields.',
        };
    }

    const mockResult: MarketFinderOutput = {
        markets: [
            { marketName: `${validatedFields.data.district} Central Market`, location: `${validatedFields.data.district}`},
            { marketName: `Regional Agri-Hub, Near ${validatedFields.data.district}`, location: `${validatedFields.data.state}`},
        ]
    };
    return { message: 'Displaying high-quality sample markets.', result: mockResult };
}
    
export async function handleDisorderReport(
    prevState: DisorderReportState,
    formData: FormData
): Promise<DisorderReportState> {
    const validatedFields = disorderReportSchema.safeParse({
        year: formData.get('year'),
        state: formData.get('state'),
        district: formData.get('district'),
    });

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Validation failed. Please check the fields.',
        };
    }

    const mockResult: DisorderReportOutput = {
        report: [
            { disorderName: 'Rice Blast', affectedCrops: ['Rice'], summary: 'A fungal disease that caused significant yield loss in the region during humid conditions.' },
            { disorderName: 'Bollworm', affectedCrops: ['Cotton'], summary: 'A major pest for cotton, leading to damaged bolls and reduced fiber quality.'},
        ]
    };
    return { message: 'Displaying high-quality sample report.', result: mockResult };
}

export async function handleGetYearlyCropCalendar(
    input: GenerateYearlyCropCalendarInput
): Promise<GenerateYearlyCropCalendarOutput> {
    const mockResult: GenerateYearlyCropCalendarOutput = {
        seasons: [
            { seasonName: 'Kharif', months: 'June - October', description: 'The monsoon crop season.', suggestedCrops: ['Rice', 'Maize', 'Millet', 'Cotton', 'Soybean'] },
            { seasonName: 'Rabi', months: 'October - March', description: 'The winter crop season.', suggestedCrops: ['Wheat', 'Barley', 'Mustard', 'Gram', 'Peas'] },
            { seasonName: 'Zaid', months: 'March - June', description: 'The summer crop season.', suggestedCrops: ['Watermelon', 'Muskmelon', 'Cucumber', 'Bitter Gourd'] },
        ]
    };
    return mockResult;
}

export async function handleSoilGasAnalysis(
    prevState: SoilGasAnalysisState,
    formData: FormData
): Promise<SoilGasAnalysisState> {
    const validatedFields = soilGasAnalysisSchema.safeParse({
        soilName: formData.get('soilName'),
    });

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Validation failed. Please check the fields.',
        };
    }

    const mockResult: SoilGasAnalysisOutput = {
        composition: [
            { gasName: 'Nitrogen', percentage: 78 },
            { gasName: 'Oxygen', percentage: 20 },
            { gasName: 'Carbon Dioxide', percentage: 1.5 },
            { gasName: 'Other', percentage: 0.5 },
        ]
    };
    return { message: 'Displaying high-quality sample analysis.', result: mockResult };
}

export async function handleSensorDataAnalysis(
    prevState: SensorDataState,
    formData: FormData
): Promise<SensorDataState> {
    const validatedFields = sensorDataSchema.safeParse({
        state: formData.get('state'),
        district: formData.get('district'),
    });

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Validation failed. Please check the fields.',
        };
    }

    const mockResult: SensorDataOutput = {
        airQuality: [
            { name: 'AQI', value: 68, unit: ''},
            { name: 'PM2.5', value: 22, unit: 'µg/m³' },
        ],
        waterQuality: [
            { name: 'pH', value: 7.1, unit: ''},
            { name: 'Turbidity', value: 4, unit: 'NTU' },
        ],
        soilNutrients: [
            { name: 'Nitrogen', value: 140, unit: 'kg/ha'},
            { name: 'Phosphorus', value: 55, unit: 'kg/ha' },
            { name: 'Potassium', value: 200, unit: 'kg/ha' },
        ]
    };
    return { message: 'Displaying high-quality sample analysis.', result: mockResult };
}

export async function handleWaterLevelAnalysis(
    prevState: WaterLevelState,
    formData: FormData
): Promise<WaterLevelState> {
    const validatedFields = waterLevelSchema.safeParse({
        city: formData.get('city'),
        district: formData.get('district'),
    });

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Validation failed. Please check the fields.',
        };
    }
    const currentYear = new Date().getFullYear();
    const mockResult: UndergroundWaterLevelOutput = {
        waterLevels: [
            { year: currentYear - 4, level: 12.5 },
            { year: currentYear - 3, level: 13.1 },
            { year: currentYear - 2, level: 13.8 },
            { year: currentYear - 1, level: 14.2 },
            { year: currentYear, level: 15.0 },
        ]
    };
    return { message: 'Displaying high-quality sample analysis.', result: mockResult };
}

export async function voiceAgentFlow(input: VoiceAgentInput): Promise<VoiceAgentOutput> {
    return {
        text: "I'm in presentation mode, so I'm providing a quick sample response. In a live scenario, I would provide a detailed answer to your question.",
        audioUrl: PLACEHOLDER_AUDIO_DATA_URI
    };
}

export async function handleGetEnvironmentalData(
    input: { latitude: number; longitude: number }
) : Promise<EnvironmentalDataOutput> {
    const mockResult: EnvironmentalDataOutput = {
        city: 'Simulated City',
        state: 'Simulated State',
        temperature: 29,
        humidity: 75,
        waterAvailability: 80,
        soilQuality: 88,
        solarIntensity: 92,
    };
    return mockResult;
}

export async function handleGetLiveConditions(
    input: { latitude: number; longitude: number }
): Promise<TamilNaduData> {
    const mockEnvData: EnvironmentalDataOutput = {
        city: 'Salem',
        state: 'Tamil Nadu',
        temperature: 31,
        humidity: 68,
        waterAvailability: 78,
        soilQuality: 85,
        solarIntensity: 91,
    };
    const mockSensorData: SensorDataOutput = {
        airQuality: [{ name: 'AQI', value: 62, unit: "" }, { name: 'PM2.5', value: 18, unit: "µg/m³" }, { name: 'Oxygen', value: 20.8, unit: "%" }, { name: 'Carbon Dioxide', value: 0.04, unit: "%"}],
        waterQuality: [{ name: 'pH', value: 7.3, unit: '' }, { name: 'Turbidity', value: 4.5, unit: 'NTU' }, { name: 'Dissolved Oxygen', value: 6.8, unit: 'mg/L' }],
        soilNutrients: [{ name: 'Nitrogen', value: 125, unit: 'kg/ha' }, { name: 'Phosphorus', value: 48, unit: 'kg/ha' }, { name: 'Potassium', value: 180, unit: 'kg/ha' }],
    };
    return { envData: mockEnvData, sensorData: mockSensorData };
}

export async function handleFarmReport(
    prevState: FarmReportState,
    formData: FormData
): Promise<FarmReportState> {
    const validatedFields = farmReportSchema.safeParse({
        crop: formData.get('crop'),
        state: formData.get('state'),
        district: formData.get('district'),
    });

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Validation failed. Please check the fields.',
        };
    }
    const mockResult: FarmReportOutput = {
        weather: { summary: "Expect partly cloudy skies with a high of 31°C. Low chance of rain." },
        pestAndDisease: { outlook: `Favorable conditions for aphid activity on ${validatedFields.data.crop}. Scout fields regularly.`},
        tasks: ['Check soil moisture levels.', 'Monitor for early signs of pests.', 'Prepare for irrigation if no rain occurs.'],
        market: { snapshot: `Local market prices for ${validatedFields.data.crop} are currently stable.`}
    };
    return { message: 'Displaying high-quality sample report.', result: mockResult };
}

export async function handleNdviAnalysis(
    prevState: NdviAnalysisState,
    formData: FormData
): Promise<NdviAnalysisState> {
    const validatedFields = ndviAnalysisSchema.safeParse({
        cropName: formData.get('ndviCropName'),
    });

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Validation failed. Please check the fields.',
        };
    }

    const mockResult: NdviAnalysisOutput = {
        ndviScore: 0.78,
        summary: `The simulated NDVI score indicates healthy and dense vegetation for ${validatedFields.data.cropName}.`,
        keyMetrics: [
            { name: 'Veg. Cover', value: 85, unit: '%' },
            { name: 'Chlorophyll', value: 75, unit: '%' },
            { name: 'Water Stress', value: 20, unit: '%' },
        ]
    };
    return { message: 'Displaying high-quality sample analysis.', result: mockResult };
}
    
export async function handleGetTamilNaduData(): Promise<TamilNaduData> {
    const envData: EnvironmentalDataOutput = {
        city: 'Chennai',
        state: 'Tamil Nadu',
        temperature: 32,
        humidity: 78,
        waterAvailability: 70,
        soilQuality: 82,
        solarIntensity: 88,
    };
    const sensorData: SensorDataOutput = {
        airQuality: [{ name: 'AQI', value: 75, unit: ''}, { name: 'PM2.5', value: 28, unit: 'µg/m³' }],
        waterQuality: [{ name: 'pH', value: 7.5, unit: ''}, { name: 'Turbidity', value: 6, unit: 'NTU' }],
        soilNutrients: [{ name: 'Nitrogen', value: 130, unit: 'kg/ha'}, { name: 'Phosphorus', value: 50, unit: 'kg/ha' }, { name: 'Potassium', value: 190, unit: 'kg/ha' }],
    };
    return { envData, sensorData };
}

export async function handleCropRotationPlan(
    prevState: CropRotationState,
    formData: FormData
): Promise<CropRotationState> {
    const validatedFields = cropRotationSchema.safeParse({
        cropName: formData.get('cropName'),
        soilName: formData.get('soilName'),
    });

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Validation failed. Please check the fields.',
        };
    }

    const mockResult: CropRotationOutput = {
        plans: [
            {
                planName: 'Soil-Fertility Booster',
                strategy: `This rotation focuses on improving soil nitrogen levels and organic matter, benefiting ${validatedFields.data.cropName}.`,
                cropSequence: [
                    { crop: 'Green Gram (Legume)', duration: 3 },
                    { crop: validatedFields.data.cropName, duration: 4 },
                    { crop: 'Leafy Greens', duration: 2 },
                    { crop: 'Fallow', duration: 3 },
                ]
            },
            {
                planName: 'Pest-Control Rotation',
                strategy: 'This plan disrupts pest and disease cycles by alternating crop families, reducing the need for pesticides.',
                cropSequence: [
                    { crop: 'Marigold (Trap Crop)', duration: 2 },
                    { crop: validatedFields.data.cropName, duration: 4 },
                    { crop: 'Mustard', duration: 3 },
                    { crop: 'Millet', duration: 3 },
                ]
            }
        ]
    };
    return { message: 'Displaying high-quality sample rotation plans.', result: mockResult };
}

export async function handleHistoricalAreaAnalysis(
    prevState: HistoricalAreaAnalysisState,
    formData: FormData
): Promise<HistoricalAreaAnalysisState> {
    const validatedFields = historicalAreaAnalysisSchema.safeParse({
        north: parseFloat(formData.get('north') as string),
        south: parseFloat(formData.get('south') as string),
        east: parseFloat(formData.get('east') as string),
        west: parseFloat(formData.get('west') as string),
    });

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Validation failed. Invalid coordinates provided.',
        };
    }

    const currentYear = new Date().getFullYear();
    const mockResult: HistoricalAreaAnalysisOutput = {
        temperatureData: Array.from({length: 10}, (_, i) => ({ year: currentYear - 9 + i, avgTemp: 28 + Math.random() + i * 0.1})),
        waterLevelData: Array.from({length: 10}, (_, i) => ({ year: currentYear - 9 + i, level: 15 + Math.random() + i * 0.2 })),
        weatherEvents: [
            { year: currentYear - 2, event: 'Drought', summary: 'Moderate drought affected the Kharif season crops.'},
            { year: currentYear - 5, event: 'Unseasonal Rains', summary: 'Heavy rains in November damaged harvested crops.'},
        ]
    };
    return { message: 'Displaying high-quality sample analysis.', result: mockResult };
}

export async function handleMarketAnalysis(
    prevState: MarketAnalysisState,
    formData: FormData
  ): Promise<MarketAnalysisState> {
    const validatedFields = marketAnalysisSchema.safeParse({
      cropName: formData.get('cropName'),
      state: formData.get('state'),
      district: formData.get('district'),
      acres: formData.get('acres'),
    });
  
    if (!validatedFields.success) {
      return {
        errors: validatedFields.error.flatten().fieldErrors,
        message: 'Validation failed. Please check the fields.',
      };
    }
    
    const mockResult: MarketAnalysisState['result'] = {
        markets: {
            markets: [
                { marketName: `${validatedFields.data.district} Central Market`, location: `${validatedFields.data.district}, ${validatedFields.data.state}` },
                { marketName: 'Regional Agri-Hub', location: `Near ${validatedFields.data.district}` },
                { marketName: 'Farmers Cooperative Market', location: `${validatedFields.data.district}` }
            ]
        },
        prices: {
            currentPricePerTon: '₹25,000',
            priceHistory: [
                { year: new Date().getFullYear() - 4, price: 21000 },
                { year: new Date().getFullYear() - 3, price: 22500 },
                { year: new Date().getFullYear() - 2, price: 23000 },
                { year: new Date().getFullYear() - 1, price: 24500 },
                { year: new Date().getFullYear(), price: 25000 }
            ],
            priceTrend: 'upward'
        },
        details: {
            duration: '110-120 days',
            waterCapacity: 'Moderate',
            estimatedCost: '₹30,000 - ₹35,000',
            totalWaterNeeded: '~6,000 cubic meters'
        }
    };
   return { message: 'Displaying high-quality sample analysis.', result: mockResult };
  }

export async function handleMixedCropSuggestion(
    prevState: MixedCropSuggestionState,
    formData: FormData
): Promise<MixedCropSuggestionState> {
    const validatedFields = mixedCropSuggestionFormSchema.safeParse({
        primaryCrop: formData.get('primaryCrop'),
        state: formData.get('state'),
        district: formData.get('district'),
    });

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Validation failed. Please check the fields.',
        };
    }

    const mockResult: MixedCropSuggestionOutput = {
        suggestions: [
            {
                companionCrop: 'Coriander',
                reasoning: 'Coriander acts as a natural pest repellent for the primary crop, reducing the need for chemical pesticides. It also provides an additional, early-maturing cash crop.',
                analysis: {
                    yieldIncreasePercentage: 5,
                    costIncreasePercentage: 10,
                    pestReductionBenefit: 8,
                    soilHealthBenefit: 4,
                    summary: 'Excellent combination. The minor cost increase is offset by pest reduction benefits and income from the companion crop, leading to higher overall profitability.'
                }
            },
            {
                companionCrop: 'Onion',
                reasoning: 'Onions have a short duration and can be harvested before the main crop\'s peak growth, making efficient use of land. Their strong smell can confuse and deter common pests.',
                analysis: {
                    yieldIncreasePercentage: 3,
                    costIncreasePercentage: 12,
                    pestReductionBenefit: 6,
                    soilHealthBenefit: 3,
                    summary: 'A viable option for land optimization. Provides a good secondary income source with moderate pest control benefits.'
                }
            }
        ]
    };
    return { primaryCrop: validatedFields.data.primaryCrop, message: 'Displaying high-quality sample suggestions.', result: mockResult };
}
