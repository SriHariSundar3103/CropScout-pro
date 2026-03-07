
'use client';

import { useActionState, useEffect, useState, memo } from "react";
import { useFormStatus } from "react-dom";
import { handleOutcomeForecast } from "@/app/actions";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertCircle, Bot, BrainCircuit, Droplets, Loader2, Sprout, Sun, Info, MapPin, Wind, Nut, CheckCircle } from "lucide-react";
import { motion, AnimatePresence } from 'framer-motion';
import { Bar, BarChart as RechartsBarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { IndianStatesAndDistricts } from "@/lib/india-states-districts";
import type { SimulatorState } from "@/app/definitions";
import { FeatureInfo } from "./feature-info";

function SimulateButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending} className="w-full">
            {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <BrainCircuit className="mr-2 h-4 w-4" />}
            {pending ? 'Simulating...' : 'Fetch Data & Simulate'}
        </Button>
    );
}

const MemoizedDataChart = memo(function DataChart({ data, title, icon: Icon }: { data: {name: string, value: number, unit: string}[], title: string, icon: React.ElementType }) {
    return (
        <div>
            <h5 className="font-semibold text-primary flex items-center gap-2 mb-2"><Icon className="h-5 w-5" /> {title}</h5>
            <div className="h-40 w-full text-xs">
                <ResponsiveContainer width="100%" height="100%">
                    <RechartsBarChart data={data} margin={{ top: 5, right: 0, left: -20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="name" tickLine={false} axisLine={false} />
                        <YAxis tickLine={false} axisLine={false} />
                        <Tooltip
                            contentStyle={{
                                background: "hsl(var(--card))",
                                border: "1px solid hsl(var(--border))",
                                borderRadius: "var(--radius)",
                                fontSize: '0.75rem',
                            }}
                            cursor={{ fill: 'hsl(var(--muted))' }}
                            formatter={(value, name, props) => [`${value} ${props.payload.unit}`, name]}
                        />
                         <Bar dataKey="value" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </RechartsBarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
});
MemoizedDataChart.displayName = 'MemoizedDataChart';


export function PredictionSimulator() {
    const [state, formAction] = useActionState<SimulatorState, FormData>(handleOutcomeForecast, {});
    const [selectedState, setSelectedState] = useState<string>('');
    const [selectedDistrict, setSelectedDistrict] = useState<string>('');
    const [districts, setDistricts] = useState<string[]>([]);
    
    useEffect(() => {
        if (selectedState) {
          const stateData = IndianStatesAndDistricts.states.find(s => s.state === selectedState);
          setDistricts(stateData?.districts || []);
          setSelectedDistrict('');
        } else {
          setDistricts([]);
        }
    }, [selectedState]);


    const {result} = state;
    const envData = result?.envData;
    const forecast = result?.forecast;
    const sensorData = result?.sensorData;

    return (
        <Card>
            <CardHeader>
                <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                        <CardTitle className="flex items-center gap-2"><BrainCircuit /> Smart Prediction Simulator</CardTitle>
                        <CardDescription>Enter crop and location details, and the simulator will forecast the outcome.</CardDescription>
                    </div>
                    <FeatureInfo 
                        title="About the Smart Prediction Simulator"
                        description="This powerful AI tool forecasts the potential outcome of a crop in a specific location. By providing the crop name and location, the AI fetches relevant environmental and sensor data, then simulates the crop's growth to predict yield, final growth stage, and provides actionable recommendations to improve your results."
                    />
                </div>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <form action={formAction} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="cropName">Crop Name</Label>
                        <Input id="cropName" name="cropName" placeholder="e.g., Tomato" aria-describedby="crop-name-error" />
                        {state.errors?.cropName && <p id="crop-name-error" className="text-sm text-destructive">{state.errors.cropName[0]}</p>}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="state">State</Label>
                            <Select name="state" value={selectedState} onValueChange={setSelectedState}>
                            <SelectTrigger id="state">
                                <SelectValue placeholder="Select a state" />
                            </SelectTrigger>
                            <SelectContent>
                                {IndianStatesAndDistricts.states.map(s => (
                                <SelectItem key={s.state} value={s.state}>{s.state}</SelectItem>
                                ))}
                            </SelectContent>
                            </Select>
                            {state.errors?.state && <p className="text-sm text-destructive">{state.errors.state[0]}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="district">District</Label>
                            <Select name="district" value={selectedDistrict} onValueChange={setSelectedDistrict} disabled={!selectedState}>
                            <SelectTrigger id="district">
                                <SelectValue placeholder="Select a district" />
                            </SelectTrigger>
                            <SelectContent>
                                {districts.map(d => (
                                <SelectItem key={d} value={d}>{d}</SelectItem>
                                ))}
                            </SelectContent>
                            </Select>
                            {state.errors?.district && <p className="text-sm text-destructive">{state.errors.district[0]}</p>}
                        </div>
                    </div>
                    
                     <div className="space-y-2">
                        <Label htmlFor="acres">Acres</Label>
                        <Input id="acres" name="acres" type="number" placeholder="e.g., 5" aria-describedby="acres-error" />
                        {state.errors?.acres && <p id="acres-error" className="text-sm text-destructive">{state.errors.acres[0]}</p>}
                    </div>

                    <SimulateButton />
                </form>

                 <div className="border rounded-lg p-6 flex flex-col justify-center">
                    <h4 className="font-semibold mb-4 text-center">AI-Generated Forecast</h4>
                    <AnimatePresence mode="wait">
                        {!result && !state.message ? (
                            <motion.div key="initial" initial={{opacity: 0}} animate={{opacity: 1}} exit={{opacity: 0}} className="flex flex-col items-center justify-center text-center text-muted-foreground h-full py-10">
                                <Bot className="h-12 w-12 mb-4" />
                                <p className="font-semibold">Awaiting Details</p>
                                <p className="text-sm">Enter crop and location details to run a forecast simulation.</p>
                            </motion.div>
                        ) : forecast && sensorData && envData ? (
                            <motion.div key="result" initial={{opacity: 0, y: 20}} animate={{opacity: 1, y: 0}} exit={{opacity: 0, y: -20}} className="space-y-6">
                                <div className="text-center">
                                    <p className="text-sm text-muted-foreground">Predicted Yield for {envData.city}</p>
                                    <p className="text-5xl font-bold text-primary">{forecast.predictedYield}</p>
                                    <p className="text-xs text-muted-foreground">Confidence: {Math.round(forecast.confidence * 100)}%</p>
                                </div>
                                
                                <div className="space-y-4 pt-4 border-t">
                                     <MemoizedDataChart data={[{name: 'Temp', value: envData.temperature, unit: '°C'}, {name: 'Water', value: envData.waterAvailability, unit: '%'}, {name: 'Soil', value: envData.soilQuality, unit: '%'}]} title="Environmental Conditions" icon={MapPin} />
                                     <MemoizedDataChart data={sensorData.airQuality} title="Air Quality" icon={Wind} />
                                     <MemoizedDataChart data={sensorData.waterQuality} title="Water Quality" icon={Droplets} />
                                     <MemoizedDataChart data={sensorData.soilNutrients} title="Soil Nutrients" icon={Nut} />
                                </div>

                                <div>
                                    <Label className="flex items-center gap-2"><Info className="h-4 w-4"/> Recommendations</Label>
                                    <ul className="mt-2 text-sm text-muted-foreground space-y-2">
                                        {forecast.recommendations.map((rec, index) => (
                                             <li key={index} className="flex items-start gap-2">
                                                <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                                                <span>{rec}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                
                            </motion.div>
                        ) : (
                            <motion.div key="error" initial={{opacity: 0}} animate={{opacity: 1}} exit={{opacity: 0}} className="flex flex-col items-center justify-center text-center text-destructive h-full py-10">
                                <AlertCircle className="h-10 w-10 mb-4" />
                                <p className="font-semibold">Simulation Failed</p>
                                <p className="text-sm">{state.message}</p>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </CardContent>
        </Card>
    );
}
