
'use client';
import { useActionState, useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import { handleLocationAnalysis, LocationAnalysisState } from "@/app/actions";
import { IndianStatesAndDistricts } from "@/lib/india-states-districts";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { AlertCircle, Bot, CheckCircle, Earth, Loader2, Map, MapPin, Search, Droplets, Thermometer, Wind, Sprout } from "lucide-react";
import { Separator } from "../ui/separator";
import { Badge } from "../ui/badge";
import { Progress } from "../ui/progress";
import { FeatureInfo } from "./feature-info";

function AnalyzeButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Search className="mr-2 h-4 w-4" />}
      {pending ? 'Analyzing...' : 'Analyze Location'}
    </Button>
  );
}

const analysisDetails = [
    { id: "soil-type", label: "Soil Type", defaultChecked: true },
    { id: "humidity", label: "Humidity", defaultChecked: true },
    { id: "moisture", label: "Moisture", defaultChecked: true },
    { id: "nutrient-levels", label: "Nutrient Levels" },
];

function Gauge({ value, unit, label, icon: Icon }: { value: number; unit?: string; label: string; icon: React.ElementType }) {
    return (
        <div className="flex flex-col items-center justify-center gap-2 rounded-lg border p-4">
            <div className="relative h-20 w-20">
                <svg className="h-full w-full" viewBox="0 0 36 36">
                    <path
                        className="text-muted/50"
                        d="M18 2.0845
                          a 15.9155 15.9155 0 0 1 0 31.831
                          a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                    />
                    <path
                        className="text-primary"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeDasharray={`${value}, 100`}
                        d="M18 2.0845
                          a 15.9155 15.9155 0 0 1 0 31.831
                          a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                    />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-xl font-bold">{value}{unit}</span>
                </div>
            </div>
            <div className="flex items-center gap-2 text-sm font-medium">
                <Icon className="h-4 w-4 text-muted-foreground" />
                <span>{label}</span>
            </div>
        </div>
    )
}

export function LocationAnalyzer() {
  const [state, formAction, isPending] = useActionState(handleLocationAnalysis, { message: undefined, errors: {}, result: undefined });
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

  const handleViewOnMap = () => {
    if(selectedState && selectedDistrict) {
      const query = `${selectedDistrict}, ${selectedState}`;
      const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
      window.open(url, '_blank');
    }
  };
  
  const renderAnalysisItem = (item: { topic: string; data: { value: string | number; unit?: string | undefined; }}) => {
    const { topic, data } = item;
    const { value, unit } = data;

    switch(topic) {
        case 'Humidity':
            return <Gauge value={Number(value)} unit={unit} label="Humidity" icon={Droplets} />
        case 'Moisture':
            return <Gauge value={Number(value)} unit={unit} label="Moisture" icon={Thermometer} />
        case 'Soil Type':
            return (
                <div className="flex flex-col items-center justify-center gap-2 rounded-lg border p-4 text-center">
                     <Sprout className="h-8 w-8 text-primary"/>
                    <p className="text-sm font-medium">Soil Type</p>
                    <p className="text-lg font-bold">{String(value)}</p>
                </div>
            )
        default:
            return (
                 <div className="rounded-lg border p-4">
                    <h4 className="font-semibold text-primary flex items-center gap-2"><MapPin className="h-4 w-4" />{topic}</h4>
                    <p className="text-sm text-muted-foreground mt-1">{value}{unit}</p>
                 </div>
            )
    }
  }


  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
      <Card className="lg:col-span-2">
        <CardHeader>
            <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                    <CardTitle className="flex items-center gap-2">
                        <Earth className="h-6 w-6" />
                        Location-Specific Analysis
                    </CardTitle>
                    <CardDescription>Select a location and the details you want to analyze.</CardDescription>
                </div>
                <FeatureInfo 
                    title="About Location-Specific Analysis"
                    description="This tool provides a detailed, AI-generated report for any district in India. Select a state and district, then choose the specific details you're interested in, such as soil type, humidity, moisture, and nutrient levels. The AI will generate a report based on typical data for that region."
                />
            </div>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="space-y-4">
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
              <Label>Details to Analyze</Label>
              <div className="rounded-md border p-4">
                <div className="grid grid-cols-2 gap-4">
                    {analysisDetails.map(item => (
                    <div key={item.id} className="flex items-center space-x-2">
                        <Checkbox 
                        id={item.id} 
                        name="details" 
                        value={item.label} 
                        defaultChecked={item.defaultChecked}
                        />
                        <Label htmlFor={item.id} className="font-normal">{item.label}</Label>
                    </div>
                    ))}
                </div>
              </div>
              {state.errors?.details && <p className="text-sm text-destructive">{state.errors.details[0]}</p>}
            </div>

            <AnalyzeButton />

             <div className="flex items-center space-x-2 pt-2">
                <Checkbox id="view-on-map" onCheckedChange={handleViewOnMap} disabled={!selectedDistrict}/>
                <Label htmlFor="view-on-map" className="font-normal flex items-center gap-2 text-muted-foreground">
                    <Map className="h-4 w-4" /> View selected location on map
                </Label>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="lg:col-span-3 flex flex-col">
        <CardHeader>
          <CardTitle>Analysis Report</CardTitle>
          <CardDescription>AI-generated report for your selected location will appear here.</CardDescription>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col justify-center">
            {isPending ? (
              <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-full py-10">
                <Loader2 className="h-10 w-10 mb-4 animate-spin text-primary" />
                <p className="font-semibold">Analyzing location...</p>
              </div>
            ) : state.message && !state.result ? (
              <div className="flex flex-col items-center justify-center text-center text-destructive h-full py-10">
                <AlertCircle className="h-10 w-10 mb-4" />
                <p className="font-semibold">An error occurred</p>
                <p className="text-sm">{state.message}</p>
              </div>
            ) : state.result ? (
              <div className="space-y-4 animate-in fade-in-50">
                 {state.message && state.result && (
                  <div className="flex items-center justify-between text-sm mb-4">
                    <div className="flex items-center text-emerald-600">
                        <CheckCircle className="h-4 w-4 mr-2" />
                        <p>{state.message}</p>
                    </div>
                    {state.result.isDrought && <Badge variant="destructive">Drought Alert</Badge>}
                  </div>
                )}
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                    {state.result.analysis.map((item, index) => (
                        <div key={index}>
                            {renderAnalysisItem(item)}
                        </div>
                    ))}
                </div>
              </div>
            ) : (
                <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-full py-10">
                    <Bot className="h-12 w-12 mb-4" />
                    <p>No analysis performed yet.</p>
                    <p className="text-sm">Please select a location and details, then click "Analyze".</p>
                </div>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
