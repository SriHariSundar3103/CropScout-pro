'use client';
import { useActionState, useEffect, useState, useTransition } from "react";
import { useFormStatus } from "react-dom";
import { handleCropRecommendation, handleMarketAnalysis, handleMixedCropSuggestion } from "@/app/actions";
import { IndianStatesAndDistricts } from "@/lib/india-states-districts";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { AlertCircle, Bot, Loader2, Search, Sprout, Info, AreaChart, CircleDollarSign, Store, MapPin, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useAppContext } from "@/context/app-context";
import type { MarketAnalysisState, Recommendation, Market, MixedCropSuggestionState } from "../definitions";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, Cell } from 'recharts';
import { FeatureInfo } from "@/components/feature/feature-info";
import { CropDetailsDialog } from "@/components/feature/crop-details-dialog";


function AnalyzeButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Search className="mr-2 h-4 w-4" />}
      {pending ? 'Analyzing...' : 'Get Recommendations'}
    </Button>
  );
}

function MarketAnalysisButton() {
    const { pending } = useFormStatus();
    return (
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Search className="mr-2 h-4 w-4" />}
        {pending ? 'Analyzing Market...' : 'Run Market Analysis'}
      </Button>
    );
}

function MixedCropButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sprout className="mr-2 h-4 w-4" />}
      {pending ? 'Suggesting...' : 'Get Mixed Crop Suggestions'}
    </Button>
  );
}

export default function AnalysisPage() {
  const { toast } = useToast();
  const { updateReportData } = useAppContext();
  const [cropRecState, cropRecFormAction] = useActionState(handleCropRecommendation, { message: undefined, result: undefined, errors: undefined });
  const [marketAnalysisState, marketAnalysisFormAction] = useActionState<MarketAnalysisState, FormData>(handleMarketAnalysis, {});
  const [mixedCropState, mixedCropFormAction] = useActionState<MixedCropSuggestionState, FormData>(handleMixedCropSuggestion, {});
  
  const [selectedState, setSelectedState] = useState<string>('');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('');
  const [districts, setDistricts] = useState<string[]>([]);
  
  const [marketAnalysisStateSelect, setMarketAnalysisStateSelect] = useState<string>('');
  const [marketAnalysisDistrict, setMarketAnalysisDistrict] = useState<string>('');
  const [marketAnalysisDistricts, setMarketAnalysisDistricts] = useState<string[]>([]);

  const [mixedCropStateSelect, setMixedCropStateSelect] = useState<string>('');
  const [mixedCropDistrict, setMixedCropDistrict] = useState<string>('');
  const [mixedCropDistricts, setMixedCropDistricts] = useState<string[]>([]);
  
  const [selectedCrop, setSelectedCrop] = useState<Recommendation | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isGettingLocation, setIsGettingLocation] = useState<string | null>(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);
  
  useEffect(() => {
    if (selectedState) {
      const stateData = IndianStatesAndDistricts.states.find(s => s.state === selectedState);
      setDistricts(stateData?.districts || []);
      setSelectedDistrict('');
    } else {
      setDistricts([]);
    }
  }, [selectedState]);

  useEffect(() => {
    if (marketAnalysisStateSelect) {
      const stateData = IndianStatesAndDistricts.states.find(s => s.state === marketAnalysisStateSelect);
      setMarketAnalysisDistricts(stateData?.districts || []);
      setMarketAnalysisDistrict('');
    } else {
        setMarketAnalysisDistricts([]);
    }
  }, [marketAnalysisStateSelect]);
  
  useEffect(() => {
    if (mixedCropStateSelect) {
      const stateData = IndianStatesAndDistricts.states.find(s => s.state === mixedCropStateSelect);
      setMixedCropDistricts(stateData?.districts || []);
      setMixedCropDistrict('');
    } else {
        setMixedCropDistricts([]);
    }
  }, [mixedCropStateSelect]);

  useEffect(() => {
    if (cropRecState.result) {
      updateReportData({ cropRecommendations: cropRecState.result });
    }
  }, [cropRecState.result, updateReportData]);


  const handleCropClick = (crop: Recommendation) => {
    setSelectedCrop(crop);
    setIsDialogOpen(true);
  }

  const handleMarketClick = (market: Market) => {
    if (isGettingLocation) return;
    setIsGettingLocation(market.marketName);

    if (!navigator.geolocation) {
      toast({
        variant: "destructive",
        title: "Geolocation Not Supported",
        description: "Your browser does not support geolocation.",
      });
      setIsGettingLocation(null);
      return;
    }

    toast({
        title: "Fetching your location...",
        description: "Please allow location access to get directions.",
    });

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const destination = `${market.marketName}, ${market.location}`;
        const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${latitude},${longitude}&destination=${encodeURIComponent(destination)}`;
        window.open(googleMapsUrl, "_blank");
        setIsGettingLocation(null);
      },
      (error) => {
        toast({
          variant: "destructive",
          title: "Location Access Denied",
          description: `Could not get your location for ${market.marketName}. Please enable location services.`,
        });
        console.error("Error getting location:", error);
        setIsGettingLocation(null);
      }
    );
  };
  
    const getTrendIcon = (trend: 'upward' | 'downward' | 'stable') => {
      switch(trend) {
          case 'upward': return <TrendingUp className="h-5 w-5 text-green-500" />;
          case 'downward': return <TrendingDown className="h-5 w-5 text-destructive" />;
          case 'stable': return <Minus className="h-5 w-5 text-muted-foreground" />;
      }
  }

  return (
    <DashboardLayout pageTitle="Crop & Market Analysis">
        <div className="space-y-8">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                                <CardTitle>Crop Recommendation</CardTitle>
                                <CardDescription>Select a location to get AI-powered crop recommendations.</CardDescription>
                            </div>
                            <FeatureInfo 
                                title="About Crop Recommendation"
                                description="This feature uses AI to analyze your selected location (State and District) and recommends the most suitable crops. The recommendations are based on local climate, soil types, water availability, and economic viability."
                            />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <form action={cropRecFormAction} className="space-y-4">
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
                                    {cropRecState.errors?.state && <p className="text-sm text-destructive">{cropRecState.errors.state[0]}</p>}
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
                                    {cropRecState.errors?.district && <p className="text-sm text-destructive">{cropRecState.errors.district[0]}</p>}
                                </div>
                            </div>
                            <AnalyzeButton />
                        </form>
                    </CardContent>
                </Card>

                <Card className="lg:col-span-3">
                    <CardHeader>
                        <CardTitle>AI-Generated Crop Recommendations</CardTitle>
                        <CardDescription>Based on your selected location, here are suggested crops. Click one for details.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {cropRecState.result ? (
                            <div className="space-y-4 animate-in fade-in-50">
                                {cropRecState.result.recommendations.map((rec, index) => (
                                    <div key={index} className="flex items-start gap-4 p-4 border rounded-lg cursor-pointer hover:bg-muted/50" onClick={() => handleCropClick(rec)}>
                                        <div className="mt-1">
                                            <Sprout className="h-5 w-5 text-primary" />
                                        </div>
                                        <div className="grid gap-1.5">
                                            <p className="font-bold text-base">
                                                {rec.cropName}
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                <span className="font-semibold">Best Sowing Season:</span> {rec.sowingSeason}
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                <span className="font-semibold">Reasoning:</span> {rec.reasoning}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : cropRecState.message ? (
                            <div className="flex flex-col items-center justify-center text-center text-destructive h-64">
                                <AlertCircle className="h-10 w-10 mb-4" />
                                <p className="font-semibold">Could not get recommendations.</p>
                                <p className="text-sm">{cropRecState.message}</p>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-64">
                                <Bot className="h-12 w-12 mb-4" />
                                <p>Recommendations will appear here once you select a location.</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
            
            <Card>
                <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                            <CardTitle className="flex items-center gap-2"><Sprout /> Mixed Crop Suggester</CardTitle>
                            <CardDescription>Enter a primary crop and location. The AI will then search for and analyze the most beneficial companion crops for intercropping, providing a detailed cost-benefit breakdown.</CardDescription>
                        </div>
                        <FeatureInfo 
                            title="About Mixed Crop Suggester"
                            description="This advanced AI tool helps you practice intercropping or mixed cropping. Provide a primary crop and your location, and the AI will research and suggest the most beneficial companion crops. It provides a detailed cost-benefit analysis, including effects on yield, cost, pest control, and soil health."
                        />
                    </div>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <form action={mixedCropFormAction} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="primaryCrop">Primary Crop</Label>
                            <Input id="primaryCrop" name="primaryCrop" placeholder="e.g., Rice, Sugarcane" />
                            {mixedCropState.errors?.primaryCrop && <p className="text-sm text-destructive">{mixedCropState.errors.primaryCrop[0]}</p>}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="mixed-crop-state">State</Label>
                                <Select name="state" value={mixedCropStateSelect} onValueChange={setMixedCropStateSelect}>
                                <SelectTrigger id="mixed-crop-state">
                                    <SelectValue placeholder="Select a state" />
                                </SelectTrigger>
                                <SelectContent>
                                    {IndianStatesAndDistricts.states.map(s => (
                                    <SelectItem key={s.state} value={s.state}>{s.state}</SelectItem>
                                    ))}
                                </SelectContent>
                                </Select>
                                {mixedCropState.errors?.state && <p className="text-sm text-destructive">{mixedCropState.errors.state[0]}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="mixed-crop-district">District</Label>
                                <Select name="district" value={mixedCropDistrict} onValueChange={setMixedCropDistrict} disabled={!mixedCropStateSelect}>
                                <SelectTrigger id="mixed-crop-district">
                                    <SelectValue placeholder="Select a district" />
                                </SelectTrigger>
                                <SelectContent>
                                    {mixedCropDistricts.map(d => (
                                    <SelectItem key={d} value={d}>{d}</SelectItem>
                                    ))}
                                </SelectContent>
                                </Select>
                                {mixedCropState.errors?.district && <p className="text-sm text-destructive">{mixedCropState.errors.district[0]}</p>}
                            </div>
                        </div>
                        <MixedCropButton />
                    </form>

                    <div className="border rounded-lg p-4">
                        <h4 className="font-semibold mb-3">AI-Powered Suggestions</h4>
                        {!mixedCropState.result && !mixedCropState.message ? (
                            <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-full py-10">
                                <Bot className="h-10 w-10 mb-4" />
                                <p className="font-semibold">Awaiting Details</p>
                                <p className="text-sm">Enter a primary crop and location to get suggestions.</p>
                            </div>
                        ) : mixedCropState.result ? (
                            <div className="space-y-6 animate-in fade-in-50 max-h-[30rem] overflow-y-auto pr-2">
                                {mixedCropState.result.suggestions.map((rec, index) => {
                                    const chartData = [
                                        { name: "Yield", value: rec.analysis.yieldIncreasePercentage, fill: "hsl(var(--primary))" },
                                        { name: "Pest Control", value: rec.analysis.pestReductionBenefit * 10, fill: "hsl(var(--chart-2))" },
                                        { name: "Soil Health", value: rec.analysis.soilHealthBenefit * 10, fill: "hsl(var(--chart-3))" },
                                        { name: "Cost", value: rec.analysis.costIncreasePercentage, fill: "hsl(var(--destructive))" },
                                    ];
                                    return (
                                    <div key={index} className="p-4 border-b last:border-b-0">
                                        <p className="font-bold text-primary text-lg">
                                            {mixedCropState.primaryCrop} + {rec.companionCrop}
                                        </p>
                                        <p className="text-sm text-muted-foreground mt-1 mb-4">{rec.reasoning}</p>

                                        <div className="h-48 w-full my-4">
                                            {isClient && (
                                                <ResponsiveContainer width="100%" height="100%">
                                                    <BarChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                                                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                                        <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                                                        <YAxis unit="%" fontSize={12} />
                                                        <Tooltip
                                                            contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))" }}
                                                            formatter={(value: number, name: string, props: any) => {
                                                                if (props.payload.name === 'Pest Control' || props.payload.name === 'Soil Health') {
                                                                    return [`${value / 10}/10`, 'Benefit Score'];
                                                                }
                                                                return [`${value}%`, props.payload.name];
                                                            }}
                                                        />
                                                        <Bar dataKey="value">
                                                            {chartData.map((entry, i) => (
                                                                <Cell key={`cell-${i}`} fill={entry.fill} />
                                                            ))}
                                                        </Bar>
                                                    </BarChart>
                                                </ResponsiveContainer>
                                            )}
                                        </div>

                                        <p className="text-xs text-muted-foreground italic bg-muted p-3 rounded-md">{rec.analysis.summary}</p>
                                    </div>
                                )})}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center text-center text-destructive h-full py-10">
                                <AlertCircle className="h-10 w-10 mb-4" />
                                <p className="font-semibold">Could not get suggestions.</p>
                                <p className="text-sm">{mixedCropState.message}</p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                            <CardTitle>Market Analysis</CardTitle>
                            <CardDescription>Get a full market analysis including nearby markets, prices, and cost estimates for your crop.</CardDescription>
                        </div>
                        <FeatureInfo 
                            title="About Market Analysis"
                            description="This comprehensive tool provides a full economic picture for your chosen crop and location. It fetches nearby agricultural markets (mandis), analyzes historical and current price trends, and estimates cultivation costs and water requirements based on your land area."
                        />
                    </div>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <form action={marketAnalysisFormAction} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="cropName">Crop Name</Label>
                            <Input id="cropName" name="cropName" placeholder="e.g., Rice, Tomato" aria-describedby="market-crop-error"/>
                            {marketAnalysisState.errors?.cropName && <p id="market-crop-error" className="text-sm text-destructive">{marketAnalysisState.errors.cropName[0]}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="acres">Area in Acres</Label>
                            <Input id="acres" name="acres" type="number" placeholder="e.g., 2.5" aria-describedby="market-acres-error"/>
                            {marketAnalysisState.errors?.acres && <p id="market-acres-error" className="text-sm text-destructive">{marketAnalysisState.errors.acres[0]}</p>}
                        </div>
                         <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="market-state">State</Label>
                                <Select name="state" value={marketAnalysisStateSelect} onValueChange={setMarketAnalysisStateSelect}>
                                <SelectTrigger id="market-state">
                                    <SelectValue placeholder="Select a state" />
                                </SelectTrigger>
                                <SelectContent>
                                    {IndianStatesAndDistricts.states.map(s => (
                                    <SelectItem key={s.state} value={s.state}>{s.state}</SelectItem>
                                    ))}
                                </SelectContent>
                                </Select>
                                {marketAnalysisState.errors?.state && <p className="text-sm text-destructive">{marketAnalysisState.errors.state[0]}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="market-district">District</Label>
                                <Select name="district" value={marketAnalysisDistrict} onValueChange={setMarketAnalysisDistrict} disabled={!marketAnalysisStateSelect}>
                                <SelectTrigger id="market-district">
                                    <SelectValue placeholder="Select a district" />
                                </SelectTrigger>
                                <SelectContent>
                                    {marketAnalysisDistricts.map(d => (
                                    <SelectItem key={d} value={d}>{d}</SelectItem>
                                    ))}
                                </SelectContent>
                                </Select>
                                {marketAnalysisState.errors?.district && <p className="text-sm text-destructive">{marketAnalysisState.errors.district[0]}</p>}
                            </div>
                        </div>
                        <MarketAnalysisButton />
                    </form>
                    <div className="border rounded-lg p-4">
                        <h4 className="font-semibold mb-3">Analysis Results</h4>
                        {!marketAnalysisState.result && !marketAnalysisState.message ? (
                            <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-full py-10">
                                <Bot className="h-10 w-10 mb-4" />
                                <p className="font-semibold">Awaiting Details</p>
                                <p className="text-sm">Enter crop, acres, and location to run analysis.</p>
                            </div>
                        ) : marketAnalysisState.result ? (
                            <div className="space-y-6 animate-in fade-in-50 max-h-[30rem] overflow-y-auto pr-2">
                                <div>
                                    <h5 className="font-semibold text-primary">Price Analysis</h5>
                                    <div className="flex items-baseline justify-between mt-2">
                                        <div>
                                            <p className="text-sm text-muted-foreground">Current Price / Ton</p>
                                            <p className="text-3xl font-bold">{marketAnalysisState.result.prices.currentPricePerTon}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm text-muted-foreground">Price Trend</p>
                                            <div className="flex items-center gap-1 font-bold capitalize">
                                                {getTrendIcon(marketAnalysisState.result.prices.priceTrend)}
                                                {marketAnalysisState.result.prices.priceTrend}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="h-48 w-full mt-2">
                                        {isClient && (
                                            <ResponsiveContainer width="100%" height="100%">
                                                <BarChart data={marketAnalysisState.result.prices.priceHistory}>
                                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                                    <XAxis dataKey="year" fontSize={12} tickLine={false} axisLine={false} />
                                                    <YAxis fontSize={12} tickLine={false} axisLine={false} unit="₹" width={40} />
                                                    <Tooltip
                                                        contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))" }}
                                                        formatter={(value) => [`₹${(value as number).toLocaleString('en-IN')}/ton`, 'Avg Price']}
                                                    />
                                                    <Bar dataKey="price" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                                                </BarChart>
                                            </ResponsiveContainer>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <h5 className="font-semibold text-primary">Nearby Markets</h5>
                                    <ul className="space-y-2 mt-2">
                                        {marketAnalysisState.result.markets.markets.map((market, index) => (
                                            <li key={index} className="flex items-center justify-between cursor-pointer group p-1.5 rounded-md hover:bg-muted" onClick={() => handleMarketClick(market)}>
                                                <div>
                                                    <p className="font-medium text-sm group-hover:text-primary transition-colors">{market.marketName}</p>
                                                    <p className="text-xs text-muted-foreground">{market.location}</p>
                                                </div>
                                                {isGettingLocation === market.marketName ? (
                                                    <Loader2 className="h-4 w-4 text-primary animate-spin"/>
                                                ) : (
                                                    <MapPin className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors"/>
                                                )}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                
                                <div>
                                    <h5 className="font-semibold text-primary">Cost & Resource Estimates</h5>
                                    <div className="grid grid-cols-2 gap-2 text-center mt-2">
                                        <div className="rounded-lg border p-2">
                                            <CircleDollarSign className="mx-auto h-6 w-6 text-muted-foreground mb-1" />
                                            <p className="text-xs text-muted-foreground">Est. Cost</p>
                                            <p className="text-sm font-bold">{marketAnalysisState.result.details.estimatedCost}</p>
                                        </div>
                                        <div className="rounded-lg border p-2">
                                            <AreaChart className="mx-auto h-6 w-6 text-muted-foreground mb-1" />
                                            <p className="text-xs text-muted-foreground">Total Water</p>
                                            <p className="text-sm font-bold">{marketAnalysisState.result.details.totalWaterNeeded}</p>
                                        </div>
                                    </div>
                                </div>

                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center text-center text-destructive h-full py-10">
                                <AlertCircle className="h-10 w-10 mb-4" />
                                <p className="font-semibold">Could not run analysis.</p>
                                <p className="text-sm">{marketAnalysisState.message}</p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>

        </div>
        <CropDetailsDialog crop={selectedCrop} isOpen={isDialogOpen} onOpenChange={setIsDialogOpen} />
    </DashboardLayout>
  );
}
