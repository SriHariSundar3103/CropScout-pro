
'use client';
import { useActionState, useEffect } from 'react';
import { useFormStatus } from 'react-dom';
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { handleDiseaseSolution, handleNewsForCropAndRegion, handleSeasonalDiseasePrediction } from '@/app/actions';
import { AlertCircle, Bot, CheckCircle, HeartPulse, Loader2, ThermometerSun, Stethoscope, Search, Newspaper } from 'lucide-react';
import { useAppContext } from '@/context/app-context';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ResponsiveContainer, BarChart as RechartsBarChart, XAxis, YAxis, Tooltip, CartesianGrid, Bar } from 'recharts';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { FeatureInfo } from '@/components/feature/feature-info';

function PestSubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      {pending ? 'Searching...' : 'Get Pest & Disease News'}
    </Button>
  );
}

function SeasonalSubmitButton() {
    const { pending } = useFormStatus();
    return (
      <Button type="submit" disabled={pending} className="w-full">
        {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {pending ? 'Predicting...' : 'Predict Seasonal Diseases'}
      </Button>
    );
}

function SolutionSubmitButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending} className="w-full">
            {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {pending ? 'Finding Solution...' : 'Find Treatment Plan'}
        </Button>
    );
}

export default function PestsPage() {
  const { region, updateReportData } = useAppContext();
  
  const initialNewsState = { message: undefined, errors: {}, result: undefined };
  const [newsState, newsDispatch] = useActionState(handleNewsForCropAndRegion, initialNewsState);

  const initialSeasonalState = { message: undefined, errors: {}, result: undefined };
  const [seasonalState, seasonalDispatch] = useActionState(handleSeasonalDiseasePrediction, initialSeasonalState);

  const initialSolutionState = { message: undefined, errors: {}, result: undefined };
  const [solutionState, solutionDispatch] = useActionState(handleDiseaseSolution, initialSolutionState);

  useEffect(() => {
    if (newsState.result) {
      updateReportData({ pestAndDiseaseNews: newsState.result });
    }
  }, [newsState.result, updateReportData]);


  return (
    <DashboardLayout pageTitle="Pest & Disease Alerts">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            <Card>
            <CardHeader>
                <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                        <CardTitle className="flex items-center gap-2"><Newspaper /> Pest & Disease News</CardTitle>
                        <CardDescription>Enter a crop and region to get the latest AI-generated news and alerts.</CardDescription>
                    </div>
                    <FeatureInfo 
                        title="About Pest & Disease News"
                        description="This feature provides a simulated but realistic news feed for pest and disease outbreaks. By entering a crop type and region, you can get the latest AI-generated headlines and summaries, helping you stay informed about potential threats in your area."
                    />
                </div>
            </CardHeader>
            <CardContent>
                <form action={newsDispatch} className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="cropType">Crop Type</Label>
                    <Input id="cropType" name="cropType" placeholder="e.g., Rice, Cotton" aria-describedby="crop-type-error"/>
                    {newsState.errors?.cropType && <p id="crop-type-error" className="text-sm text-destructive">{newsState.errors.cropType[0]}</p>}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="region">Region</Label>
                    <Input id="region" name="region" defaultValue={region} placeholder="e.g., Thanjavur, Tamil Nadu" aria-describedby="region-error"/>
                    {newsState.errors?.region && <p id="region-error" className="text-sm text-destructive">{newsState.errors.region[0]}</p>}
                </div>
                <PestSubmitButton />
                </form>
            </CardContent>
            </Card>
            
            <Card className="flex flex-col">
            <CardHeader>
                <CardTitle>AI-Generated News Feed</CardTitle>
                <CardDescription>Pest and disease alerts will appear here. Click to expand.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col justify-center space-y-4">
                {!newsState.result && !newsState.message && (
                <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-full py-10">
                    <Bot className="h-10 w-10 mb-4" />
                    <p>No news has been generated yet.</p>
                    <p className="text-sm">Fill out the form to see the results.</p>
                </div>
                )}
                {newsState.result && (
                <Accordion type="single" collapsible className="w-full animate-in fade-in-50">
                    {newsState.result.news.map((item, index) => (
                    <AccordionItem value={`item-${index}`} key={index}>
                        <AccordionTrigger>{item.headline}</AccordionTrigger>
                        <AccordionContent>
                        <p className="text-muted-foreground">{item.summary}</p>
                        </AccordionContent>
                    </AccordionItem>
                    ))}
                </Accordion>
                )}
                {newsState.message && !newsState.result && (
                    <div className="flex items-center justify-center text-center text-destructive h-full py-10">
                        <AlertCircle className="h-10 w-10 mb-4" />
                        <div>
                            <p className="font-semibold">An error occurred.</p>
                            <p className="text-sm">{newsState.message}</p>
                        </div>
                    </div>
                )}
            </CardContent>
            </Card>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
            <Card>
            <CardHeader>
                <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                        <CardTitle className="flex items-center gap-2">
                            <ThermometerSun className="h-6 w-6" />
                            Seasonal Disease Prediction
                        </CardTitle>
                        <CardDescription>Enter a month and crop to predict seasonal disease risks.</CardDescription>
                    </div>
                    <FeatureInfo 
                        title="About Seasonal Disease Prediction"
                        description="This predictive tool helps you anticipate potential disease outbreaks. By providing a crop name and a month, the AI analyzes typical seasonal patterns and predicts the likelihood (as a percentage) of common diseases affecting that crop during that time, allowing for proactive planning."
                    />
                </div>
            </CardHeader>
            <CardContent>
                <form action={seasonalDispatch} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                    <Label htmlFor="month">Month</Label>
                    <Input id="month" name="month" placeholder="e.g., July" aria-describedby="month-error"/>
                    {seasonalState.errors?.month && <p id="month-error" className="text-sm text-destructive">{seasonalState.errors.month[0]}</p>}
                    </div>
                    <div className="space-y-2">
                    <Label htmlFor="seasonalCropName">Crop Name</Label>
                    <Input id="seasonalCropName" name="cropName" placeholder="e.g., Rice" aria-describedby="crop-name-error"/>
                    {seasonalState.errors?.cropName && <p id="crop-name-error" className="text-sm text-destructive">{seasonalState.errors.cropName[0]}</p>}
                    </div>
                </div>
                <SeasonalSubmitButton />
                </form>
            </CardContent>
            </Card>

            <Card className="flex flex-col">
            <CardHeader>
                <CardTitle>Seasonal Disease Report</CardTitle>
                <CardDescription>Potential diseases for the selected crop and month.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col justify-center">
                {!seasonalState.result && !seasonalState.message && (
                    <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-full py-10">
                        <Bot className="h-10 w-10 mb-4" />
                        <p className="font-semibold">Awaiting Input</p>
                        <p className="text-sm">Enter a month and crop to predict seasonal disease risks.</p>
                    </div>
                )}
                {seasonalState.result && seasonalState.result.diseases.length > 0 && (
                <div className="animate-in fade-in-50">
                    <Table>
                    <TableHeader>
                        <TableRow>
                        <TableHead>Disease Name</TableHead>
                        <TableHead className="text-right">Affection %</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {seasonalState.result.diseases.map((d, i) => (
                        <TableRow key={i}>
                            <TableCell className="font-medium">{d.diseaseName}</TableCell>
                            <TableCell className="text-right">{d.affectionPercentage}%</TableCell>
                        </TableRow>
                        ))}
                    </TableBody>
                    </Table>
                </div>
                )}
                {seasonalState.result && seasonalState.result.diseases.length === 0 && (
                    <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-full py-10">
                        <CheckCircle className="h-10 w-10 mb-4 text-green-500" />
                        <p>No significant seasonal diseases predicted for this crop and month.</p>
                    </div>
                )}
                {seasonalState.message && !seasonalState.result && (
                    <div className="flex items-center justify-center text-center text-destructive h-full py-10">
                        <AlertCircle className="h-10 w-10 mb-4" />
                        <div>
                            <p className="font-semibold">An error occurred.</p>
                            <p className="text-sm">{seasonalState.message}</p>
                        </div>
                    </div>
                )}
            </CardContent>
            </Card>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-5">
            <Card className="lg:col-span-2">
                <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                            <CardTitle className="flex items-center gap-2">
                                <Stethoscope className="h-6 w-6" />
                                Disease Treatment Planner
                            </CardTitle>
                            <CardDescription>Get an AI-generated treatment plan for a specific disease.</CardDescription>
                        </div>
                        <FeatureInfo 
                            title="About Disease Treatment Planner"
                            description="This feature provides a comprehensive, AI-generated treatment plan for a specific disease affecting a particular crop. Enter the disease and crop name, and the AI will generate a detailed solution, including a step-by-step cure timeline with actions and expected outcomes."
                        />
                    </div>
                </CardHeader>
                <CardContent>
                    <form action={solutionDispatch} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="diseaseName">Disease Name</Label>
                            <Input id="diseaseName" name="diseaseName" placeholder="e.g., Powdery Mildew" aria-describedby="disease-name-error"/>
                            {solutionState.errors?.diseaseName && <p id="disease-name-error" className="text-sm text-destructive">{solutionState.errors.diseaseName[0]}</p>}
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="solutionCropName">Crop Name</Label>
                            <Input id="solutionCropName" name="cropName" placeholder="e.g., Grapes" aria-describedby="solution-crop-name-error"/>
                            {solutionState.errors?.cropName && <p id="solution-crop-name-error" className="text-sm text-destructive">{solutionState.errors.cropName[0]}</p>}
                        </div>
                        <SolutionSubmitButton />
                    </form>
                </CardContent>
            </Card>
            <Card className="lg:col-span-3 flex flex-col">
                <CardHeader>
                    <CardTitle>AI Treatment Plan &amp; Timeline</CardTitle>
                    <CardDescription>The recommended treatment plan will appear here.</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-1 flex-col justify-center space-y-4">
                    {!solutionState.result && !solutionState.message && (
                        <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-full py-20">
                            <Bot className="h-12 w-12 mb-4" />
                            <p>Awaiting disease and crop information.</p>
                        </div>
                    )}
                    {solutionState.result && (
                        <div className="space-y-6 animate-in fade-in-50">
                            <div>
                                <h3 className="font-semibold text-lg flex items-center gap-2 mb-2"><HeartPulse /> Cure Timeline</h3>
                                <div className="h-[200px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <RechartsBarChart data={solutionState.result.cureTimeline} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                            <XAxis dataKey="stage" fontSize={12} tickLine={false} axisLine={false} />
                                            <YAxis fontSize={12} tickLine={false} axisLine={false} hide/>
                                            <Tooltip
                                            contentStyle={{
                                                background: "hsl(var(--card))",
                                                border: "1px solid hsl(var(--border))",
                                                borderRadius: "var(--radius)"
                                            }}
                                            />
                                            <Bar dataKey="action" name="Action" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                                        </RechartsBarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                             <div>
                                <h3 className="font-semibold text-lg flex items-center gap-2 mb-2"><Stethoscope /> Treatment Plan</h3>
                                <Accordion type="single" collapsible className="w-full">
                                  {solutionState.result.cureTimeline.map((step, index) => (
                                    <AccordionItem value={`item-${index}`} key={index}>
                                      <AccordionTrigger>{step.stage}: {step.action}</AccordionTrigger>
                                      <AccordionContent>
                                        <p className="text-muted-foreground">{step.expectedOutcome}</p>
                                      </AccordionContent>
                                    </AccordionItem>
                                  ))}
                                </Accordion>
                                <div className="prose prose-sm max-w-none rounded-md border bg-muted p-4 mt-4 text-card-foreground">
                                    <h4 className="font-bold">Full Solution Details:</h4>
                                    <p>{solutionState.result.solution}</p>
                                </div>
                            </div>
                        </div>
                    )}
                    {solutionState.message && !solutionState.result && (
                        <div className="flex items-center justify-center text-center text-destructive h-full py-20">
                            <AlertCircle className="h-10 w-10 mb-4" />
                            <div>
                                <p className="font-semibold">An error occurred.</p>
                                <p className="text-sm">{solutionState.message}</p>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    </DashboardLayout>
  );
}
