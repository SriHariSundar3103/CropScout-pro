
'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { handleGenerateTimeline, handlePesticideSuggestion, handleGetYearlyCropCalendar } from '@/app/actions';
import { AlertCircle, Bot, Bug, Calendar, Loader2, Sprout, Sun, Cloud, Leaf } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Checkbox } from '@/components/ui/checkbox';
import type { GenerateYearlyCropCalendarOutput } from '../definitions';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ResponsiveContainer, BarChart, XAxis, YAxis, Tooltip, Bar } from 'recharts';
import { useEffect, useState } from 'react';
import type { TimelineState, PesticideState } from '../definitions';


function GenerateButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sprout className="mr-2 h-4 w-4" />}
      {pending ? 'Generating...' : 'Generate Timeline'}
    </Button>
  );
}

function SuggestPesticidesButton() {
    const { pending } = useFormStatus();
    return (
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Bug className="mr-2 h-4 w-4" />}
        {pending ? 'Suggesting...' : 'Suggest Pesticides'}
      </Button>
    );
}

const getSeasonIcon = (seasonName: string) => {
    if (seasonName.toLowerCase().includes('kharif')) return <Cloud className="h-5 w-5 text-blue-500" />;
    if (seasonName.toLowerCase().includes('rabi')) return <Sun className="h-5 w-5 text-amber-500" />;
    if (seasonName.toLowerCase().includes('zaid')) return <Leaf className="h-5 w-5 text-green-500" />;
    return <Calendar className="h-5 w-5 text-muted-foreground" />;
};


export default function TimelinePage() {
    const initialTimelineState: TimelineState = { message: undefined, errors: {}, result: undefined };
    const [timelineState, timelineFormAction] = useActionState(handleGenerateTimeline, initialTimelineState);
    
    const initialPesticideState: PesticideState = { message: undefined, errors: {}, result: undefined };
    const [pesticideState, pesticideFormAction] = useActionState(handlePesticideSuggestion, initialPesticideState);
    
    const [calendarData, setCalendarData] = useState<GenerateYearlyCropCalendarOutput | null>(null);
    const [calendarError, setCalendarError] = useState(false);
    const [isLoadingCalendar, setIsLoadingCalendar] = useState(true);
    const currentYear = new Date().getFullYear();

    useEffect(() => {
        async function fetchCalendar() {
            try {
                const data = await handleGetYearlyCropCalendar({ year: currentYear });
                setCalendarData(data);
            } catch (error) {
                console.error("Failed to load yearly calendar:", error);
                setCalendarError(true);
            } finally {
                setIsLoadingCalendar(false);
            }
        }
        fetchCalendar();
    }, [currentYear]);


    return (
        <DashboardLayout pageTitle="Farm Timeline">
            <div className="space-y-8">
                <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                    <div className="md:col-span-1">
                         <Card>
                            <CardHeader>
                                <CardTitle>Timeline Generator</CardTitle>
                                <CardDescription>Enter a crop name to generate its cultivation timeline and growth chart.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form action={timelineFormAction} className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="timelineCropName">Crop Name</Label>
                                        <Input id="timelineCropName" name="cropName" placeholder="e.g., Rice, Tomato" aria-describedby="timeline-crop-name-error"/>
                                        {timelineState.errors?.cropName && <p id="timeline-crop-name-error" className="text-sm text-destructive">{timelineState.errors.cropName[0]}</p>}
                                    </div>
                                    
                                    <GenerateButton />
                                    {timelineState.message && !timelineState.result && (
                                        <div className="flex items-center text-sm text-destructive mt-2">
                                            <AlertCircle className="h-4 w-4 mr-2" />
                                            <p>{timelineState.message}</p>
                                        </div>
                                    )}
                                </form>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="md:col-span-2">
                       <Card>
                            <CardHeader>
                                <CardTitle>Generated Timeline & Growth Chart</CardTitle>
                                <CardDescription>The general cultivation stages and growth percentage for your crop will appear here.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                {!timelineState.result && !timelineState.message ? (
                                    <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-60">
                                        <Bot className="h-12 w-12 mb-4" />
                                        <p className="font-semibold">Awaiting Input</p>
                                        <p className="text-sm">Please enter a crop to generate a timeline.</p>
                                    </div>
                                ) : timelineState.result ? (
                                    <div className="space-y-4 animate-in fade-in-50">
                                        <div className="h-[200px] w-full">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <BarChart data={timelineState.result.timeline}>
                                                    <XAxis dataKey="stage" stroke="#888888" fontSize={12} tickLine={false} axisLine={false}/>
                                                    <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} unit="%"/>
                                                    <Tooltip 
                                                        contentStyle={{
                                                            background: "hsl(var(--card))",
                                                            border: "1px solid hsl(var(--border))",
                                                            borderRadius: "var(--radius)"
                                                        }}
                                                    />
                                                    <Bar dataKey="growthPercentage" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Growth %" />
                                                </BarChart>
                                            </ResponsiveContainer>
                                        </div>
                                        <Accordion type="single" collapsible className="w-full">
                                            {timelineState.result.timeline.map((item, index) => (
                                                <AccordionItem value={`item-${index}`} key={index}>
                                                    <AccordionTrigger>
                                                        <div className="flex items-center gap-3">
                                                            <p className="font-medium cursor-pointer">{item.stage}</p>
                                                        </div>
                                                    </AccordionTrigger>
                                                    <AccordionContent className="pl-2 space-y-3">
                                                        <div className="flex items-start gap-3">
                                                            <Checkbox id={`stage-${index}`} className="mt-1" />
                                                            <Label htmlFor={`stage-${index}`} className="text-muted-foreground flex-1">
                                                                {item.description}
                                                            </Label>
                                                        </div>
                                                    </AccordionContent>
                                                </AccordionItem>
                                            ))}
                                        </Accordion>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center text-center text-destructive h-60">
                                        <AlertCircle className="h-12 w-12 mb-4" />
                                        <p className="font-semibold">Generation Failed</p>
                                        <p className="text-sm">{timelineState.message}</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Calendar /> Yearly Crop Calendar ({currentYear})</CardTitle>
                        <CardDescription>An AI-generated overview of Indian agricultural seasons and suggested crops.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {isLoadingCalendar ? (
                             <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-60">
                                <Loader2 className="h-12 w-12 mb-4 animate-spin text-primary" />
                                <p className="font-semibold">Loading Calendar...</p>
                            </div>
                        ) : calendarError ? (
                             <div className="flex flex-col items-center justify-center text-center text-destructive h-60">
                                <AlertCircle className="h-12 w-12 mb-4" />
                                <p className="font-semibold">Could not load calendar.</p>
                                <p className="text-sm">Please try refreshing the page.</p>
                            </div>
                        ) : calendarData ? (
                            <div className="space-y-6 animate-in fade-in-50">
                                {calendarData.seasons.map((season, index) => (
                                    <div key={index} className="relative rounded-lg border p-6">
                                        <div className="absolute -top-3 left-4 bg-background px-2">
                                            <h3 className="font-bold text-xl flex items-center gap-2">
                                                {getSeasonIcon(season.seasonName)}
                                                {season.seasonName}
                                                <span className="text-sm font-medium text-muted-foreground ml-2">({season.months})</span>
                                            </h3>
                                        </div>
                                        <p className="text-muted-foreground mt-2 mb-4 italic">{season.description}</p>
                                        <Separator className="mb-4"/>
                                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
                                            {season.suggestedCrops.map(crop => (
                                                <Badge key={crop} variant="secondary" className="justify-center py-1">{crop}</Badge>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : null}
                    </CardContent>
                </Card>


                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Bug /> Pesticide Suggester</CardTitle>
                        <CardDescription>Enter a crop name to get AI-powered pesticide suggestions.</CardDescription>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <form action={pesticideFormAction} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="pesticideCropName">Crop Name</Label>
                                <Input id="pesticideCropName" name="pesticideCropName" placeholder="e.g., Cotton" aria-describedby="pesticide-crop-name-error"/>
                                {pesticideState.errors?.cropName && <p id="pesticide-crop-name-error" className="text-sm text-destructive">{pesticideState.errors.cropName[0]}</p>}
                            </div>
                            <SuggestPesticidesButton />
                        </form>
                        <div className="border rounded-lg p-4">
                            <h4 className="font-semibold mb-3">Suggestions</h4>
                             {!pesticideState.result && !pesticideState.message ? (
                                <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-full py-10">
                                    <Bot className="h-10 w-10 mb-4" />
                                    <p>Awaiting crop name to suggest pesticides.</p>
                                </div>
                            ) : pesticideState.result ? (
                                <div className="space-y-4 animate-in fade-in-50">
                                    <div className="h-[200px] w-full">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={pesticideState.result.suggestions}>
                                                <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false}/>
                                                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} unit="%"/>
                                                <Tooltip 
                                                    contentStyle={{
                                                        background: "hsl(var(--card))",
                                                        border: "1px solid hsl(var(--border))",
                                                        borderRadius: "var(--radius)"
                                                    }}
                                                />
                                                <Bar dataKey="effectiveness" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Effectiveness" />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                    <Accordion type="single" collapsible className="w-full">
                                        {pesticideState.result.suggestions.map((item, index) => (
                                            <AccordionItem value={`item-${index}`} key={index}>
                                                <AccordionTrigger>
                                                    <div className="flex items-center gap-3">
                                                        <Label htmlFor={`pesticide-${index}`} className="font-medium cursor-pointer">{item.name}</Label>
                                                    </div>
                                                </AccordionTrigger>
                                                <AccordionContent className="pl-4">
                                                    <p className="text-muted-foreground">{item.description}</p>
                                                </AccordionContent>
                                            </AccordionItem>
                                        ))}
                                    </Accordion>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center text-center text-destructive h-full py-10">
                                    <AlertCircle className="h-10 w-10 mb-4" />
                                    <p className="font-semibold">Could not get suggestions.</p>
                                    <p className="text-sm">{pesticideState.message}</p>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </DashboardLayout>
    );

    