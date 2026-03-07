
'use client';
import { useActionState, useCallback, useMemo } from 'react';
import { useFormStatus } from 'react-dom';
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { handleCropSuggestion, handleMonthlyInfo, handleCropRotationPlan } from '@/app/actions';
import { AlertCircle, Bot, CalendarDays, CheckCircle, Loader2, Quote, Sprout, Recycle } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { PredictionSimulator } from '@/components/feature/prediction-simulator';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend, Cell } from 'recharts';
import { Separator } from '@/components/ui/separator';
import { useAppContext } from '@/context/app-context';
import type { CropSuggestionState, MonthlyInfoState, CropRotationState } from '../definitions';
import { FeatureInfo } from '@/components/feature/feature-info';


function SoilSubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sprout className="mr-2 h-4 w-4" />}
      {pending ? 'Suggesting...' : 'Get Suggestions'}
    </Button>
  );
}

function MonthlySubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CalendarDays className="mr-2 h-4 w-4" />}
      {pending ? 'Generating...' : 'Get Monthly Info'}
    </Button>
  );
}

function RotationSubmitButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending} className="w-full">
            {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Recycle className="mr-2 h-4 w-4" />}
            {pending ? 'Planning...' : 'Get Rotation Plans'}
        </Button>
    );
}

const chartColors = ["#8884d8", "#82ca9d", "#ffc658", "#ff8042", "#0088FE", "#00C49F", "#FFBB28"];


export default function SimulatorPage() {
  const { cache, setCache } = useAppContext();

  const initialCropState: CropSuggestionState = { message: undefined, errors: {}, result: undefined };
  
  const cropSuggestionAction = async (prevState: CropSuggestionState, formData: FormData): Promise<CropSuggestionState> => {
    const key = `crop-suggestion:${formData.get('soilType')}`;
    if (cache.has(key)) {
      return cache.get(key);
    }
    const result = await handleCropSuggestion(prevState, formData);
    if (result.result) {
      setCache(new Map(cache.set(key, result)));
    }
    return result;
  };
  const [cropState, cropDispatch] = useActionState(cropSuggestionAction, initialCropState);

  const initialMonthlyState: MonthlyInfoState = { message: undefined, errors: {}, result: undefined };
  
  const monthlyInfoAction = async (prevState: MonthlyInfoState, formData: FormData): Promise<MonthlyInfoState> => {
    const key = `monthly-info:${formData.get('month')}`;
    if (cache.has(key)) {
      return cache.get(key);
    }
    const result = await handleMonthlyInfo(prevState, formData);
    if (result.result) {
      setCache(new Map(cache.set(key, result)));
    }
    return result;
  };
  const [monthlyState, monthlyDispatch] = useActionState(monthlyInfoAction, initialMonthlyState);
  
  const initialRotationState: CropRotationState = { message: undefined, errors: {}, result: undefined };
  const [rotationState, rotationDispatch] = useActionState(handleCropRotationPlan, initialRotationState);


  return (
    <DashboardLayout pageTitle="Simulations & Suggesters">
      <div className="space-y-8">
        <PredictionSimulator />
        
        <Card>
            <CardHeader>
                <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                        <CardTitle className="flex items-center gap-2"><Recycle /> Crop Rotation Planner</CardTitle>
                        <CardDescription>Enter a crop and soil type to generate AI-powered rotation plans.</CardDescription>
                    </div>
                    <FeatureInfo 
                        title="About Crop Rotation Planner"
                        description="Crop rotation is key to maintaining soil health and managing pests. This tool generates multiple, distinct rotation plans based on your primary crop and soil type. Each plan includes a sequence of crops, their duration, and the strategy behind the rotation (e.g., boosting nitrogen, controlling pests)."
                    />
                </div>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <form action={rotationDispatch} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="rotationCropName">Primary Crop Name</Label>
                        <Input id="rotationCropName" name="cropName" placeholder="e.g., Rice" aria-describedby="rotation-crop-error"/>
                        {rotationState.errors?.cropName && <p id="rotation-crop-error" className="text-sm text-destructive">{rotationState.errors.cropName[0]}</p>}
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="rotationSoilName">Soil Name</Label>
                        <Input id="rotationSoilName" name="soilName" placeholder="e.g., Alluvial Soil" aria-describedby="rotation-soil-error"/>
                        {rotationState.errors?.soilName && <p id="rotation-soil-error" className="text-sm text-destructive">{rotationState.errors.soilName[0]}</p>}
                    </div>
                    <RotationSubmitButton />
                </form>

                <div className="border rounded-lg p-4">
                    <h4 className="font-semibold mb-3">AI-Generated Rotation Plans</h4>
                    {!rotationState.result && !rotationState.message ? (
                        <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-full py-10">
                            <Bot className="h-10 w-10 mb-4" />
                            <p className="font-semibold">Awaiting Details</p>
                            <p className="text-sm">Enter a primary crop and soil type to get AI-powered rotation plans.</p>
                        </div>
                    ) : rotationState.result ? (
                        <div className="space-y-6 animate-in fade-in-50 max-h-96 overflow-y-auto pr-2">
                            {rotationState.result.plans.map((plan, planIndex) => (
                                <div key={planIndex} className="space-y-4">
                                    <div>
                                        <h5 className="font-bold text-primary">{plan.planName}</h5>
                                        <p className="text-sm text-muted-foreground italic">{plan.strategy}</p>
                                    </div>
                                    <div className="h-48 w-full">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={plan.cropSequence} layout="vertical" margin={{ left: 60 }}>
                                                <XAxis type="number" unit=" mo" />
                                                <YAxis dataKey="crop" type="category" hide />
                                                <Tooltip
                                                    contentStyle={{
                                                        background: "hsl(var(--card))",
                                                        border: "1px solid hsl(var(--border))",
                                                        borderRadius: "var(--radius)",
                                                        fontSize: "0.8rem",
                                                    }}
                                                />
                                                <Bar dataKey="duration" name="Duration (months)" radius={[0, 4, 4, 0]}>
                                                    {plan.cropSequence.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={chartColors[index % chartColors.length]} />
                                                    ))}
                                                </Bar>
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                    <div className='space-y-2'>
                                        {plan.cropSequence.map((item, itemIndex) => (
                                             <div key={itemIndex} className="flex items-center space-x-2">
                                                <Checkbox id={`plan-${planIndex}-item-${itemIndex}`} checked readOnly/>
                                                <Label htmlFor={`plan-${planIndex}-item-${itemIndex}`} className="font-normal text-sm">
                                                    {item.crop} <span className="text-muted-foreground">({item.duration} months)</span>
                                                </Label>
                                            </div>
                                        ))}
                                    </div>
                                    {planIndex < rotationState.result.plans.length - 1 && <Separator />}
                                </div>
                            ))}
                        </div>
                    ) : (
                         <div className="flex flex-col items-center justify-center text-center text-destructive h-full py-10">
                            <AlertCircle className="h-10 w-10 mb-4" />
                            <p className="font-semibold">Could not generate plans.</p>
                            <p className="text-sm">{rotationState.message}</p>
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
            <Card className="lg:col-span-2">
            <CardHeader>
                <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                        <CardTitle>Crop Suggester by Soil Type</CardTitle>
                        <CardDescription>Enter a soil type to get crop recommendations from our AI.</CardDescription>
                    </div>
                    <FeatureInfo 
                        title="About Crop Suggester by Soil Type"
                        description="This feature helps you choose the right crops for your soil. Enter a soil type (e.g., 'Alluvial Soil', 'Red Loam'), and the AI will provide a list of suitable crops, along with the best month to plant and a brief reason for its recommendation."
                    />
                </div>
            </CardHeader>
            <CardContent>
                <form action={cropDispatch} className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="soilType">Soil Type</Label>
                    <Input id="soilType" name="soilType" placeholder="e.g., Alluvial, Black Soil, Red Loam" aria-describedby="soil-type-error" />
                    {cropState.errors?.soilType && <p id="soil-type-error" className="text-sm text-destructive">{cropState.errors.soilType[0]}</p>}
                </div>
                <SoilSubmitButton />
                </form>
            </CardContent>
            </Card>
            
            <Card className="lg:col-span-3 flex flex-col">
            <CardHeader>
                <CardTitle>AI Crop Recommendations</CardTitle>
                <CardDescription>Suggested crops for the specified soil type will appear here.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col justify-center space-y-4">
                {!cropState.result && !cropState.message ? (
                <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-full py-20">
                    <Bot className="h-12 w-12 mb-4" />
                    <p>Awaiting soil type.</p>
                    <p className="text-sm">Enter a soil type to get AI-powered crop suggestions.</p>
                </div>
                ) : cropState.result ? (
                <div className="space-y-6 animate-in fade-in-50">
                    {cropState.message && cropState.result && (
                        <div className="flex items-center text-sm text-emerald-600">
                            <CheckCircle className="h-4 w-4 mr-2" />
                            <p>{cropState.message}</p>
                        </div>
                    )}
                    <Table>
                    <TableHeader>
                        <TableRow>
                        <TableHead>Crop Name</TableHead>
                        <TableHead>Best Month to Plant</TableHead>
                        <TableHead>Reason</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {cropState.result.suggestions.map((suggestion, index) => (
                        <TableRow key={index}>
                            <TableCell className="font-medium">{suggestion.cropName}</TableCell>
                            <TableCell>{suggestion.bestMonthToPlant}</TableCell>
                            <TableCell>{suggestion.reason}</TableCell>
                        </TableRow>
                        ))}
                    </TableBody>
                    </Table>
                </div>
                ) : (
                    <div className="flex items-center justify-center text-center text-destructive h-full py-20">
                        <AlertCircle className="h-10 w-10 mb-4" />
                        <div>
                            <p className="font-semibold">An error occurred.</p>
                            <p className="text-sm">{cropState.message}</p>
                        </div>
                    </div>
                )}
            </CardContent>
            </Card>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
            <Card className="lg:col-span-2">
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                        <CardTitle>Monthly Planner</CardTitle>
                        <CardDescription>Enter a month to get a Tamil quote and crop suggestions.</CardDescription>
                    </div>
                    <FeatureInfo 
                        title="About Monthly Planner"
                        description="This feature provides timely information for your monthly planning. Enter any month, and the AI will provide a relevant Tamil quote related to farming or the season, along with a list of crops that are ideal for planting in India during that specific month."
                    />
                </div>
              </CardHeader>
              <CardContent>
                <form action={monthlyDispatch} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="month">Month</Label>
                    <Input id="month" name="month" placeholder="e.g., July, August" aria-describedby="month-error" />
                    {monthlyState.errors?.month && <p id="month-error" className="text-sm text-destructive">{monthlyState.errors.month[0]}</p>}
                  </div>
                  <MonthlySubmitButton />
                </form>
              </CardContent>
            </Card>
            
            <Card className="lg:col-span-3 flex flex-col">
              <CardHeader>
                <CardTitle>Monthly Insights</CardTitle>
                <CardDescription>AI-generated information for the specified month will appear here.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col justify-center space-y-4">
                {!monthlyState.result && !monthlyState.message && (
                  <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-full py-20">
                    <Bot className="h-12 w-12 mb-4" />
                    <p className="font-semibold">Awaiting Input</p>
                    <p className="text-sm">Enter a month to get a Tamil quote and crop suggestions.</p>
                  </div>
                )}
                {monthlyState.result && (
                  <div className="space-y-6 animate-in fade-in-50">
                    <div>
                        <h4 className="font-semibold flex items-center gap-2"><Quote className="h-5 w-5 text-primary"/> Tamil Quote</h4>
                        <blockquote className="mt-2 border-l-2 pl-6 italic text-muted-foreground">
                            {monthlyState.result.tamilQuote}
                        </blockquote>
                    </div>
                     <div>
                        <h4 className="font-semibold flex items-center gap-2"><Sprout className="h-5 w-5 text-primary"/> Suggested Crops</h4>
                        <div className="mt-2 space-y-2">
                            {monthlyState.result.suggestedCrops.map((crop, index) => (
                                <div key={index} className="flex items-center space-x-2">
                                    <Checkbox id={`crop-${index}`} checked readOnly/>
                                    <Label htmlFor={`crop-${index}`} className="font-normal">{crop}</Label>
                                </div>
                            ))}
                        </div>
                    </div>
                  </div>
                )}
                 {monthlyState.message && !monthlyState.result && (
                    <div className="flex items-center justify-center text-center text-destructive h-full py-20">
                        <AlertCircle className="h-10 w-10 mb-4" />
                         <div>
                            <p className="font-semibold">An error occurred.</p>
                            <p className="text-sm">{monthlyState.message}</p>
                        </div>
                    </div>
                 )}
              </CardContent>
            </Card>
        </div>

      </div>
    </DashboardLayout>
  );
}
