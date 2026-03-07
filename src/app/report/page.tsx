
'use client';
import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { IndianStatesAndDistricts } from '@/lib/india-states-districts';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { handleFarmReport, handleNdviAnalysis } from '../actions';
import { useEffect, useState } from 'react';
import { AlertCircle, Bot, Brain, Calendar, Check, Cloud, DollarSign, ListTodo, Loader2, Newspaper, Search, Leaf } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Checkbox } from '@/components/ui/checkbox';
import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, XAxis, YAxis, Tooltip, Bar, CartesianGrid } from 'recharts';
import { FeatureInfo } from '@/components/feature/feature-info';


function ReportSubmitButton() {
    const { pending } = useFormStatus();
    return (
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Newspaper className="mr-2 h-4 w-4" />}
        {pending ? 'Generating Report...' : 'Generate Daily Farm Report'}
      </Button>
    );
}

function NdviSubmitButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending} className="w-full">
            {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Leaf className="mr-2 h-4 w-4" />}
            {pending ? 'Analyzing...' : 'Get NDVI Analysis'}
        </Button>
    );
}

export default function ReportPage() {
    const [reportState, reportFormAction] = useActionState(handleFarmReport, { message: undefined, result: undefined, errors: undefined });
    const [ndviState, ndviFormAction] = useActionState(handleNdviAnalysis, { message: undefined, result: undefined, errors: undefined });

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
    
    const { result: farmReportResult } = reportState;
    const { result: ndviResult } = ndviState;

    const ndviPieData = ndviResult ? [
        { name: 'NDVI', value: ndviResult.ndviScore },
        { name: 'Remainder', value: 1 - ndviResult.ndviScore }
    ] : [];
    const ndviColors = ['hsl(var(--primary))', 'hsl(var(--muted))'];


    return (
        <DashboardLayout pageTitle="Farm Report Generator">
            <div className="space-y-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-1">
                        <Card>
                            <CardHeader>
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex-1">
                                        <CardTitle>Generate Daily Report</CardTitle>
                                        <CardDescription>Select a location and crop to generate a personalized daily farm report.</CardDescription>
                                    </div>
                                    <FeatureInfo 
                                        title="About Daily Farm Report"
                                        description="This feature creates a personalized daily report tailored to your farm. By providing your primary crop and location, the AI generates a concise summary including a 24-hour weather forecast, a pest and disease outlook, a checklist of recommended tasks for the day, and a snapshot of the local market for your crop."
                                    />
                                </div>
                            </CardHeader>
                            <CardContent>
                                <form action={reportFormAction} className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="crop">Primary Crop</Label>
                                        <Input id="crop" name="crop" placeholder="e.g., Rice, Cotton" />
                                        {reportState.errors?.crop && <p className="text-sm text-destructive">{reportState.errors.crop[0]}</p>}
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="report-state">State</Label>
                                            <Select name="state" value={selectedState} onValueChange={setSelectedState}>
                                            <SelectTrigger id="report-state">
                                                <SelectValue placeholder="Select a state" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {IndianStatesAndDistricts.states.map(s => (
                                                <SelectItem key={s.state} value={s.state}>{s.state}</SelectItem>
                                                ))}
                                            </SelectContent>
                                            </Select>
                                            {reportState.errors?.state && <p className="text-sm text-destructive">{reportState.errors.state[0]}</p>}
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="report-district">District</Label>
                                            <Select name="district" value={selectedDistrict} onValueChange={setSelectedDistrict} disabled={!selectedState}>
                                            <SelectTrigger id="report-district">
                                                <SelectValue placeholder="Select a district" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {districts.map(d => (
                                                <SelectItem key={d} value={d}>{d}</SelectItem>
                                                ))}
                                            </SelectContent>
                                            </Select>
                                            {reportState.errors?.district && <p className="text-sm text-destructive">{reportState.errors.district[0]}</p>}
                                        </div>
                                    </div>
                                    <ReportSubmitButton />
                                </form>
                            </CardContent>
                        </Card>
                    </div>
                    <div className="lg:col-span-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>AI-Generated Daily Report</CardTitle>
                                <CardDescription>Your personalized farm report will appear here.</CardDescription>
                            </CardHeader>
                            <CardContent className="min-h-[400px]">
                                {!farmReportResult && !reportState.message ? (
                                    <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-full py-20">
                                        <Bot className="h-12 w-12 mb-4" />
                                        <p className="font-semibold">Awaiting Details</p>
                                        <p className="text-sm">Select a location and crop to generate your personalized daily report.</p>
                                    </div>
                                ) : farmReportResult ? (
                                    <div className="space-y-6 animate-in fade-in-50">
                                        <section>
                                            <h3 className="text-lg font-semibold flex items-center gap-2 mb-2"><Cloud className="text-primary"/> Weather Forecast</h3>
                                            <p className="text-muted-foreground">{farmReportResult.weather.summary}</p>
                                        </section>
                                        <Separator/>
                                        <section>
                                            <h3 className="text-lg font-semibold flex items-center gap-2 mb-2"><Brain className="text-primary"/> Pest & Disease Outlook</h3>
                                            <p className="text-muted-foreground">{farmReportResult.pestAndDisease.outlook}</p>
                                        </section>
                                        <Separator/>
                                        <section>
                                            <h3 className="text-lg font-semibold flex items-center gap-2 mb-2"><ListTodo className="text-primary"/> Recommended Tasks</h3>
                                            <ul className="space-y-2">
                                                {farmReportResult.tasks.map((task, index) => (
                                                    <li key={index} className="flex items-start gap-3">
                                                        <Checkbox id={`task-${index}`} className="mt-1" />
                                                        <Label htmlFor={`task-${index}`} className="font-normal">{task}</Label>
                                                    </li>
                                                ))}
                                            </ul>
                                        </section>
                                        <Separator/>
                                        <section>
                                            <h3 className="text-lg font-semibold flex items-center gap-2 mb-2"><DollarSign className="text-primary"/> Market Snapshot</h3>
                                            <p className="text-muted-foreground">{farmReportResult.market.snapshot}</p>
                                        </section>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center text-center text-destructive h-full py-20">
                                        <AlertCircle className="h-12 w-12 mb-4" />
                                        <p className="font-semibold">Could not generate report.</p>
                                        <p className="text-sm">{reportState.message}</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>

                <Card>
                    <CardHeader>
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                                <CardTitle className="flex items-center gap-2"><Leaf /> NDVI Analysis Report</CardTitle>
                                <CardDescription>Enter a crop name to get a simulated NDVI analysis for crop health monitoring.</CardDescription>
                            </div>
                            <FeatureInfo 
                                title="About NDVI Analysis Report"
                                description="NDVI (Normalized Difference Vegetation Index) is a key indicator of plant health. This tool generates a simulated NDVI analysis for a specified crop. It provides an overall NDVI score, a summary of what that score means, and a breakdown of related metrics like vegetation cover and chlorophyll content, helping you monitor crop health remotely."
                            />
                        </div>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <form action={ndviFormAction} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="ndviCropName">Crop Name</Label>
                                <Input id="ndviCropName" name="ndviCropName" placeholder="e.g., Wheat, Soybean" />
                                {ndviState.errors?.cropName && <p className="text-sm text-destructive">{ndviState.errors.cropName[0]}</p>}
                            </div>
                            <NdviSubmitButton />
                        </form>
                        <div className="border rounded-lg p-6 flex flex-col justify-center">
                            <h4 className="font-semibold mb-4 text-center">AI-Generated NDVI Analysis</h4>
                             {!ndviResult && !ndviState.message ? (
                                <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-full py-10">
                                    <Bot className="h-12 w-12 mb-4" />
                                    <p className="font-semibold">Awaiting Crop</p>
                                    <p className="text-sm">Enter a crop name to get a simulated NDVI analysis for crop health.</p>
                                </div>
                            ) : ndviResult ? (
                                <div className="space-y-6 animate-in fade-in-50">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                                        <div className="h-40 w-full relative">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <PieChart>
                                                    <Pie data={ndviPieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={40} outerRadius={60} startAngle={90} endAngle={450}>
                                                        {ndviPieData.map((entry, index) => (
                                                            <Cell key={`cell-${index}`} fill={ndviColors[index % ndviColors.length]} stroke={ndviColors[index % ndviColors.length]} />
                                                        ))}
                                                    </Pie>
                                                </PieChart>
                                            </ResponsiveContainer>
                                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
                                                <p className="text-2xl font-bold">{ndviResult.ndviScore.toFixed(2)}</p>
                                                <p className="text-xs text-muted-foreground">NDVI</p>
                                            </div>
                                        </div>
                                        <div className="text-sm text-muted-foreground">{ndviResult.summary}</div>
                                    </div>
                                    <div>
                                        <h5 className="font-semibold mb-2">Key Metrics</h5>
                                        <div className="h-48 w-full">
                                             <ResponsiveContainer width="100%" height="100%">
                                                <BarChart data={ndviResult.keyMetrics} layout="vertical" margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                                                    <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                                                    <XAxis type="number" unit="%" />
                                                    <YAxis dataKey="name" type="category" width={110} fontSize={12} />
                                                    <Tooltip
                                                        contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))" }}
                                                        cursor={{ fill: 'hsl(var(--muted))' }}
                                                    />
                                                    <Bar dataKey="value" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} barSize={20}/>
                                                </BarChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center text-center text-destructive h-full py-10">
                                    <AlertCircle className="h-12 w-12 mb-4" />
                                    <p className="font-semibold">Could not generate analysis.</p>
                                    <p className="text-sm">{ndviState.message}</p>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </DashboardLayout>
    );
}
