
'use client';

import { useState, useEffect } from "react";
import { handleGetLiveConditions } from "@/app/actions";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, CloudSun, Loader2, MapPin, Nut, Wind, Zap } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import type { TamilNaduData } from "@/app/definitions";
import { FeatureInfo } from "./feature-info";

// Chart component
function DataChart({ data, title, icon: Icon, description }: { data: {name: string, value: number, unit: string}[], title: string, icon: React.ElementType, description: string }) {
    return (
        <div className="space-y-3">
            <div className="flex items-center gap-3">
                <Icon className="h-6 w-6 text-primary" />
                <div>
                    <h3 className="font-semibold text-lg">{title}</h3>
                    <p className="text-sm text-muted-foreground">{description}</p>
                </div>
            </div>
            <div className="h-40 w-full text-xs">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data} layout="vertical" margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                        <XAxis type="number" hide />
                        <YAxis 
                            dataKey="name" 
                            type="category" 
                            width={100} 
                            tickLine={false} 
                            axisLine={false}
                        />
                        <Tooltip
                            contentStyle={{
                                background: "hsl(var(--card))",
                                border: "1px solid hsl(var(--border))",
                                borderRadius: "var(--radius)",
                                fontSize: '0.75rem',
                            }}
                            cursor={{ fill: 'hsl(var(--muted))' }}
                            formatter={(value, name, props) => [`${value}${props.payload.unit}`, name]}
                        />
                        <Bar dataKey="value" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} barSize={20} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}


export function LiveConditions() {
    const [data, setData] = useState<any | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchDataForSalem = async () => {
            setIsLoading(true);
            setError(null);
            try {
                // Coordinates for Salem, Tamil Nadu
                const latitude = 11.6643;
                const longitude = 78.1460;
                
                const result = await handleGetLiveConditions({ latitude, longitude });

                if (!result || !result.envData || !result.sensorData) {
                    throw new Error("Incomplete data received from the AI service.");
                }

                const getMetric = (arr: {name: string, value: number, unit: string}[], namePart: string) => {
                    const metric = arr.find(m => m.name.includes(namePart));
                    return metric ? metric.value : 0;
                };
                
                const chartData = {
                    location: `Salem, Tamil Nadu`, // Hardcoded location
                    weather: [
                        { name: "Temperature", value: result.envData.temperature, unit: "°C" },
                        { name: "Humidity", value: result.envData.humidity, unit: "%" },
                        { name: "Solar Intensity", value: result.envData.solarIntensity, unit: "%" },
                    ],
                    airComposition: [
                         { name: "Oxygen", value: getMetric(result.sensorData.airQuality, 'Oxygen'), unit: "%" },
                         { name: "CO₂", value: getMetric(result.sensorData.airQuality, 'Carbon Dioxide'), unit: "%" },
                    ],
                    airPollutants: [
                         { name: "AQI", value: getMetric(result.sensorData.airQuality, 'AQI'), unit: "" },
                         { name: "PM2.5", value: getMetric(result.sensorData.airQuality, 'PM2.5'), unit: "µg/m³" },
                    ],
                    soil: [
                        { name: "Soil Quality", value: result.envData.soilQuality, unit: "%" },
                        { name: "Nitrogen", value: getMetric(result.sensorData.soilNutrients, 'Nitrogen'), unit: " kg/ha" },
                        { name: "Phosphorus", value: getMetric(result.sensorData.soilNutrients, 'Phosphorus'), unit: " kg/ha" },
                        { name: "Potassium", value: getMetric(result.sensorData.soilNutrients, 'Potassium'), unit: " kg/ha" },
                    ]
                }
                setData(chartData);

            } catch (err) {
                const errorMessage = err instanceof Error ? err.message : "An unknown error occurred.";
                setError(`Failed to fetch live data for Salem. ${errorMessage}`);
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchDataForSalem();
    }, []); // Empty dependency array ensures this runs once on mount

    return (
        <Card>
            <CardHeader>
                <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                        <CardTitle>Live Conditions for Salem</CardTitle>
                        <CardDescription>Real-time, AI-generated environmental data for Salem, Tamil Nadu.</CardDescription>
                    </div>
                    <FeatureInfo 
                        title="About Live Conditions"
                        description="This component provides a live, AI-generated snapshot of key environmental data for a specific location (currently hardcoded to Salem, Tamil Nadu). It visualizes weather, air composition, air pollutants, and soil nutrient data to give you a real-time understanding of on-the-ground conditions."
                    />
                </div>
            </CardHeader>
            <CardContent>
                {isLoading ? (
                    <div className="flex items-center justify-center h-60 text-muted-foreground">
                        <Loader2 className="h-8 w-8 animate-spin mr-4" />
                        <p>Fetching data for Salem...</p>
                    </div>
                ) : error ? (
                     <div className="flex flex-col items-center justify-center h-60 text-destructive border-2 border-dashed rounded-lg p-4 text-center">
                        <AlertCircle className="h-8 w-8 mb-2" />
                        <p className="font-semibold">{error}</p>
                    </div>
                ) : data ? (
                    <div className="animate-in fade-in-50 space-y-6">
                        <h3 className="text-xl font-bold text-center text-primary flex items-center justify-center gap-2"><MapPin /> {data.location}</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                           <DataChart data={data.weather} title="Weather" description="Temp, Humidity & Solar" icon={CloudSun} />
                           <DataChart data={data.airComposition} title="Air Composition" description="Key gas levels" icon={Zap} />
                           <DataChart data={data.airPollutants} title="Air Pollutants" description="Live pollution metrics" icon={Wind} />
                           <DataChart data={data.soil} title="Soil & Moisture" description="Quality & Nutrients" icon={Nut} />
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center h-60 text-muted-foreground border-2 border-dashed rounded-lg">
                        <p>No data available.</p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
