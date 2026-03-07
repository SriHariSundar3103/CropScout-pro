
'use client';
import { useActionState, useState, useRef, useTransition, useEffect } from 'react';
import { useFormStatus } from 'react-dom';
import Image from 'next/image';
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { handlePlantDiagnosis, handleSoilConditionAnalysis, handleGetCharacteristicReport, handleSoilGasAnalysis, handleSensorDataAnalysis, handleCropSuggestion, handleWaterLevelAnalysis } from '@/app/actions';
import { AlertCircle, Bot, Check, Loader2, Upload, X, Leaf, CheckCircle, XCircle, BookOpen, Wind, BarChart, Droplets, Nut, Sprout, LineChart, Search } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { BarChart as RechartsBarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { IndianStatesAndDistricts } from '@/lib/india-states-districts';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAppContext } from '@/context/app-context';
import type { PlantDiagnosisState, SoilConditionState, SoilGasAnalysisState, SensorDataState, CharacteristicReportOutput, WaterLevelState } from '../definitions';
import type { SoilCharacteristic } from '@/lib/schemas';
import { LocationAnalyzer } from '@/components/feature/location-analyzer';
import { LiveConditions } from '@/components/feature/live-conditions';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { CropDetailsDialog } from '@/components/feature/crop-details-dialog';
import { useSearchParams } from 'next/navigation';
import { FeatureInfo } from '@/components/feature/feature-info';

function AnalyzeButton({title = 'Analyze'}: {title?: string}) {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending} className="w-full">
            {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Check className="mr-2 h-4 w-4" />}
            {pending ? `${title}ing...` : `${title} Image`}
        </Button>
    );
}

function SuggestButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending} className="w-full">
            {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Search className="mr-2 h-4 w-4" />}
            {pending ? 'Suggesting...' : 'Get Crop Suggestions'}
        </Button>
    )
}

function WaterLevelButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending} className="w-full">
            {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <LineChart className="mr-2 h-4 w-4" />}
            {pending ? 'Analyzing...' : 'Analyze Water Levels'}
        </Button>
    )
}

function ImageUploadBox({ name, title, onImageChange, error }: { name: string, title: string, onImageChange: (file: File | null) => void, error?: string }) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [preview, setPreview] = useState<string | null>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result as string);
                onImageChange(file);
            };
            reader.readAsDataURL(file);
        } else {
            setPreview(null);
            onImageChange(null);
        }
    };
    
    const handleRemoveImage = (e: React.MouseEvent) => {
        e.stopPropagation();
        setPreview(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
        onImageChange(null);
    };

    return (
        <div className='space-y-2'>
            <div
                className="relative flex justify-center items-center h-48 w-full border-2 border-dashed rounded-lg cursor-pointer hover:border-primary transition-colors bg-muted/20"
                onClick={() => fileInputRef.current?.click()}
            >
                <Input
                    id={name}
                    name={name}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    aria-describedby={`${name}-error`}
                />
                {preview ? (
                    <>
                        <Image src={preview} alt={`${title} preview`} fill className="object-cover rounded-md" />
                        <Button
                            type="button"
                            variant="destructive"
                            size="icon"
                            className="absolute top-2 right-2 z-10 h-7 w-7"
                            onClick={handleRemoveImage}
                        >
                            <X className="h-4 w-4" />
                        </Button>
                    </>
                ) : (
                    <div className="text-center text-muted-foreground p-4">
                        <Upload className="mx-auto h-8 w-8 mb-2" />
                        <p>Click to upload an image of your {title.toLowerCase()}</p>
                    </div>
                )}
            </div>
            {error && <p id={`${name}-error`} className="text-sm text-destructive">{error}</p>}
        </div>
    );
}

function CharacteristicDetailsDialog({ characteristic }: { characteristic: SoilCharacteristic }) {
    const [isOpen, setIsOpen] = useState(false);
    const [details, setDetails] = useState<CharacteristicReportOutput | null>(null);
    const [isPending, startTransition] = useTransition();

    const onOpen = (open: boolean) => {
        if(open && !details) {
            startTransition(async () => {
                const result = await handleGetCharacteristicReport({ 
                    characteristic: characteristic.characteristic, 
                    description: characteristic.description 
                });
                setDetails(result);
            });
        }
        setIsOpen(open);
    }

    const handleClick = (e: React.MouseEvent) => {
        e.preventDefault();
        onOpen(true);
    };

    return (
        <>
            <div onClick={handleClick} className="group flex items-center justify-between p-2 rounded-md cursor-pointer hover:bg-muted/50">
                <div className="flex items-center gap-2">
                    {characteristic.isPositive ? <CheckCircle className="h-4 w-4 text-green-500"/> : <XCircle className="h-4 w-4 text-destructive"/>}
                    <span className='font-medium'>{characteristic.characteristic}</span>
                </div>
                <BookOpen className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
            </div>
            <Dialog open={isOpen} onOpenChange={onOpen}>
                <DialogContent className="sm:max-w-2xl">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2"><BookOpen /> {characteristic.characteristic} Details</DialogTitle>
                        <DialogDescription>AI-generated report on potential problems and solutions.</DialogDescription>
                    </DialogHeader>
                    <div className="py-4 max-h-[60vh] overflow-y-auto">
                        {isPending ? (
                            <div className="flex items-center justify-center h-40">
                                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                            </div>
                        ) : details ? (
                            <div className="space-y-6 animate-in fade-in-50">
                                <div>
                                    <h3 className="font-semibold text-lg text-destructive mb-2">Potential Problems</h3>
                                    <div className="prose prose-sm max-w-none text-muted-foreground whitespace-pre-wrap">{details.potentialProblems}</div>
                                </div>
                                <Separator />
                                <div>
                                    <h3 className="font-semibold text-lg text-primary mb-2">Solutions & Mitigations</h3>
                                    <div className="prose prose-sm max-w-none text-muted-foreground whitespace-pre-wrap">{details.solutions}</div>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center text-muted-foreground">
                                Could not load details.
                            </div>
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}

function GasAnalysisSubmitButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending} className="w-full">
            {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wind className="mr-2 h-4 w-4" />}
            {pending ? 'Analyzing...' : 'Analyze Gas Composition'}
        </Button>
    );
}

function SensorDataSubmitButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending} className="w-full">
            {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <BarChart className="mr-2 h-4 w-4" />}
            {pending ? 'Analyzing...' : 'Analyze Sensor Data'}
        </Button>
    );
}

function DataChart({ data, title, icon: Icon }: { data: {name: string, value: number, unit: string}[], title: string, icon: React.ElementType }) {
    return (
        <div>
            <h5 className="font-semibold text-primary flex items-center gap-2 mb-2"><Icon className="h-5 w-5" /> {title}</h5>
            <div className="h-40 w-full text-xs">
                <ResponsiveContainer width="100%" height="100%">
                    <RechartsBarChart data={data} margin={{ top: 5, right: 0, left: 0, bottom: 5 }}>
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
}


export default function SoilResearchPage() {
  const { updateReportData } = useAppContext();
  const searchParams = useSearchParams();
  const defaultTab = searchParams.get('tab') || 'plant';

  const [plantState, plantFormAction] = useActionState<PlantDiagnosisState, FormData>(handlePlantDiagnosis, { message: undefined, result: undefined, errors: undefined });
  const [soilState, soilFormAction] = useActionState<SoilConditionState, FormData>(handleSoilConditionAnalysis, { message: undefined, result: undefined, errors: undefined });
  const [gasAnalysisState, gasAnalysisFormAction] = useActionState<SoilGasAnalysisState, FormData>(handleSoilGasAnalysis, {});
  const [sensorDataState, sensorDataFormAction] = useActionState<SensorDataState, FormData>(handleSensorDataAnalysis, {});
  const [cropState, cropFormAction] = useActionState(handleCropSuggestion, { message: undefined, result: undefined, errors: undefined });
  const [waterState, waterFormAction] = useActionState<WaterLevelState, FormData>(handleWaterLevelAnalysis, {});
  
  const [plantImageFile, setPlantImageFile] = useState<File|null>(null);
  const [soilImageFile, setSoilImageFile] = useState<File|null>(null);

  const [selectedState, setSelectedState] = useState<string>('');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('');
  const [districts, setDistricts] = useState<string[]>([]);
  const [selectedCrop, setSelectedCrop] = useState<{cropName: string} | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleCropClick = (crop: {cropName: string}) => {
      setSelectedCrop(crop);
      setIsDialogOpen(true);
  };
  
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
    if (soilState.result) {
      updateReportData({ soilCondition: soilState.result });
    }
  }, [soilState.result, updateReportData]);


  return (
    <DashboardLayout pageTitle="Soil & Plant Research">
        <div className="space-y-8">
            <LiveConditions />
            <Card>
                <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                            <CardTitle>Unified Image Analysis</CardTitle>
                            <CardDescription>Upload an image to identify plant diseases or analyze soil conditions.</CardDescription>
                        </div>
                         <FeatureInfo 
                            title="About Unified Image Analysis"
                            description="This is a versatile AI tool for visual analysis. Use the 'Diagnose Plant' tab to upload an image of a plant and get an instant health check for diseases. Use the 'Analyze Soil' tab to upload a soil sample image to identify its type, texture, and key characteristics."
                        />
                    </div>
                </CardHeader>
                <CardContent>
                    <Tabs defaultValue={defaultTab} className="w-full">
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="plant">Diagnose Plant</TabsTrigger>
                            <TabsTrigger value="soil">Analyze Soil</TabsTrigger>
                        </TabsList>
                        <TabsContent value="plant">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-4">
                                <form action={plantFormAction} className="space-y-4">
                                    <ImageUploadBox
                                        name="plantImage"
                                        title="Plant"
                                        onImageChange={setPlantImageFile}
                                        error={plantState.errors?.plantImage?.[0]}
                                    />
                                    <AnalyzeButton title="Diagnose"/>
                                </form>
                                <div className="border rounded-lg p-4">
                                    <h4 className="font-semibold mb-3">Plant Diagnosis Report</h4>
                                     {!plantState.result && !plantState.message ? (
                                        <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-full py-10">
                                            <Bot className="h-10 w-10 mb-4" />
                                            <p>Upload a plant image for an AI diagnosis.</p>
                                        </div>
                                    ) : plantState.result ? (
                                        <div className="space-y-4 animate-in fade-in-50">
                                            {plantState.result.identification.isPlant ? (
                                                <>
                                                    <div>
                                                        <p className="text-sm text-muted-foreground">Plant</p>
                                                        <p className="font-bold">{plantState.result.identification.commonName} <em className="text-sm font-normal">({plantState.result.identification.latinName})</em></p>
                                                    </div>
                                                    <Separator/>
                                                    <div>
                                                        <p className="text-sm text-muted-foreground">Diagnosis</p>
                                                        <div className="flex items-center gap-2">
                                                            <Badge variant={plantState.result.diagnosis.isHealthy ? "default" : "destructive"} className={cn("text-white", plantState.result.diagnosis.isHealthy ? 'bg-green-600' : 'bg-amber-600')}>
                                                                {plantState.result.diagnosis.isHealthy ? "Healthy" : "Needs Attention"}
                                                            </Badge>
                                                             {!plantState.result.diagnosis.isHealthy && <p className="font-semibold">{plantState.result.diagnosis.disease} ({Math.round(plantState.result.diagnosis.confidence * 100)}%)</p>}
                                                        </div>
                                                    </div>
                                                     {!plantState.result.diagnosis.isHealthy && (
                                                         <>
                                                          <Separator/>
                                                            <div>
                                                                <p className="text-sm text-muted-foreground">Recommendation</p>
                                                                <p className="text-sm font-medium">{plantState.result.recommendation}</p>
                                                            </div>
                                                        </>
                                                     )}
                                                </>
                                            ) : (
                                                <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-full py-10">
                                                    <Bot className="h-10 w-10 mb-4" />
                                                    <p>This doesn't look like a plant. Please try another image.</p>
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center justify-center text-center text-destructive h-full py-10">
                                            <AlertCircle className="h-10 w-10 mb-4" />
                                            <p className="font-semibold">Analysis Failed</p>
                                            <p className="text-sm">{plantState.message}</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </TabsContent>
                        <TabsContent value="soil">
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-4">
                                <form action={soilFormAction} className="space-y-4">
                                    <ImageUploadBox
                                        name="soilImage"
                                        title="Soil"
                                        onImageChange={setSoilImageFile}
                                        error={soilState.errors?.soilImage?.[0]}
                                    />
                                    <AnalyzeButton />
                                </form>
                                <div className="border rounded-lg p-4">
                                    <h4 className="font-semibold mb-3">Soil Analysis Report</h4>
                                     {!soilState.result && !soilState.message ? (
                                        <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-full py-10">
                                            <Bot className="h-10 w-10 mb-4" />
                                            <p>Upload a soil image for an AI analysis.</p>
                                        </div>
                                    ) : soilState.result ? (
                                        <div className="space-y-4 animate-in fade-in-50">
                                             <div>
                                                <p className="text-sm text-muted-foreground">Soil Type</p>
                                                <p className="font-bold">{soilState.result.soilType}</p>
                                            </div>
                                             <Separator/>
                                             <div>
                                                <p className="text-sm text-muted-foreground">Texture</p>
                                                <p className="font-bold">{soilState.result.texture}</p>
                                            </div>
                                            <Separator/>
                                             <div>
                                                <h4 className="font-semibold text-primary">Key Characteristics</h4>
                                                <div className="mt-2 space-y-1">
                                                    {soilState.result.characteristics.map((item, index) => (
                                                        <CharacteristicDetailsDialog key={index} characteristic={item} />
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center justify-center text-center text-destructive h-full py-10">
                                            <AlertCircle className="h-10 w-10 mb-4" />
                                            <p className="font-semibold">Analysis Failed</p>
                                            <p className="text-sm">{soilState.message}</p>
                                        </div>
                                    )}
                                </div>
                           </div>
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>

            <LocationAnalyzer />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <Card>
                    <CardHeader>
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                                <CardTitle className="flex items-center gap-2"><Sprout /> Crop Suggester</CardTitle>
                                <CardDescription>Enter a soil type to get AI-powered crop suggestions.</CardDescription>
                            </div>
                            <FeatureInfo 
                                title="About Crop Suggester"
                                description="This feature helps you make informed decisions about what to plant. Enter a specific soil type (e.g., 'Alluvial Soil', 'Red Loam'), and the AI will generate a list of suitable crops, including the best time to plant and the reasoning behind each suggestion."
                            />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <form action={cropFormAction} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="soilType">Soil Type</Label>
                                <Input id="soilType" name="soilType" placeholder="e.g., Red Loam, Alluvial Soil" />
                                {cropState.errors?.soilType && <p className="text-sm text-destructive">{cropState.errors.soilType[0]}</p>}
                            </div>
                            <SuggestButton />
                        </form>
                        <div className="mt-6">
                            {cropState.result ? (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Crop</TableHead>
                                            <TableHead>Best Time to Plant</TableHead>
                                            <TableHead>Reason</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {cropState.result.suggestions.map((suggestion, index) => (
                                            <TableRow key={index} onClick={() => handleCropClick(suggestion)} className="cursor-pointer">
                                                <TableCell className="font-semibold">{suggestion.cropName}</TableCell>
                                                <TableCell>{suggestion.bestMonthToPlant}</TableCell>
                                                <TableCell>{suggestion.reason}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            ) : cropState.message ? (
                                <div className="flex items-center justify-center text-center text-destructive h-40 border-2 border-dashed rounded-lg">
                                    <AlertCircle className="h-8 w-8 mb-2" />
                                    <div>
                                        <p className="font-semibold">Could not get suggestions.</p>
                                        <p className="text-sm">{cropState.message}</p>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-40 border-2 border-dashed rounded-lg">
                                    <Bot className="h-8 w-8 mb-2" />
                                    <p className="font-semibold">Awaiting Soil Type</p>
                                    <p className="text-sm">Enter a soil type above to see AI-powered crop suggestions.</p>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                                <CardTitle className="flex items-center gap-2"><LineChart /> Underground Water Level History</CardTitle>
                                <CardDescription>Get a simulated history of underground water levels for a location.</CardDescription>
                            </div>
                            <FeatureInfo 
                                title="About Water Level History"
                                description="This tool generates a simulated 5-year historical report of underground water levels for a specified city and district. It helps you visualize trends in groundwater availability over time, which is crucial for planning irrigation and long-term water management."
                            />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <form action={waterFormAction} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="city">City</Label>
                                    <Input id="city" name="city" placeholder="e.g., Chennai" />
                                    {waterState.errors?.city && <p className="text-sm text-destructive">{waterState.errors.city[0]}</p>}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="district">District</Label>
                                    <Input id="district" name="district" placeholder="e.g., Chennai" />
                                    {waterState.errors?.district && <p className="text-sm text-destructive">{waterState.errors.district[0]}</p>}
                                </div>
                            </div>
                            <WaterLevelButton />
                        </form>
                        <div className="mt-6">
                            {waterState.result ? (
                                <div className="h-56 w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <RechartsBarChart data={waterState.result.waterLevels}>
                                            <XAxis dataKey="year" stroke="#888888" fontSize={12} tickLine={false} axisLine={false}/>
                                            <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} unit="m" reversed/>
                                            <Tooltip
                                                contentStyle={{
                                                    background: "hsl(var(--card))",
                                                    border: "1px solid hsl(var(--border))"
                                                }}
                                                labelStyle={{ color: "hsl(var(--foreground))" }}
                                            />
                                            <Bar dataKey="level" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Water Level (meters)" />
                                        </RechartsBarChart>
                                    </ResponsiveContainer>
                                </div>
                            ) : waterState.message ? (
                                <div className="flex items-center justify-center text-center text-destructive h-40 border-2 border-dashed rounded-lg">
                                    <AlertCircle className="h-8 w-8 mb-2" />
                                    <div>
                                        <p className="font-semibold">Could not analyze levels.</p>
                                        <p className="text-sm">{waterState.message}</p>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-40 border-2 border-dashed rounded-lg">
                                    <Bot className="h-8 w-8 mb-2" />
                                    <p className="font-semibold">Awaiting Location</p>
                                    <p className="text-sm">Enter a city and district to see simulated historical water levels.</p>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                            <CardTitle className="flex items-center gap-2"><BarChart /> Location Sensor Data</CardTitle>
                            <CardDescription>Get AI-generated environmental sensor data for a specific location.</CardDescription>
                        </div>
                        <FeatureInfo 
                            title="About Location Sensor Data"
                            description="This tool provides a simulated but realistic dashboard of environmental sensor data for any district in India. Select a location to view AI-generated metrics for air quality (AQI, PM2.5), water quality (pH, Turbidity), and key soil nutrients (Nitrogen, Phosphorus, Potassium)."
                        />
                    </div>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <form action={sensorDataFormAction} className="space-y-4">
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
                                {sensorDataState.errors?.state && <p className="text-sm text-destructive">{sensorDataState.errors.state[0]}</p>}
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
                                {sensorDataState.errors?.district && <p className="text-sm text-destructive">{sensorDataState.errors.district[0]}</p>}
                            </div>
                        </div>
                        <SensorDataSubmitButton />
                    </form>
                    <div className="border rounded-lg p-4">
                        <h4 className="font-semibold mb-4">Sensor Data Report</h4>
                        {!sensorDataState.result && !sensorDataState.message ? (
                            <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-full py-10">
                                <Bot className="h-10 w-10 mb-4" />
                                <p className="font-semibold">Awaiting Location</p>
                                <p className="text-sm">Select a state and district to view simulated sensor data for the area.</p>
                            </div>
                        ) : sensorDataState.result ? (
                            <div className="space-y-6 animate-in fade-in-50">
                               <DataChart data={sensorDataState.result.airQuality} title="Air Quality" icon={Wind} />
                               <DataChart data={sensorDataState.result.waterQuality} title="Water Quality" icon={Droplets} />
                               <DataChart data={sensorDataState.result.soilNutrients} title="Soil Nutrients" icon={Nut} />
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center text-center text-destructive h-full py-10">
                                <AlertCircle className="h-10 w-10 mb-4" />
                                <p className="font-semibold">Analysis Failed</p>
                                <p className="text-sm">{sensorDataState.message}</p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                            <CardTitle className="flex items-center gap-2"><Wind /> Soil Gas Composition Analyzer</CardTitle>
                            <CardDescription>Enter a soil name to get an AI-generated analysis of its typical gas composition.</CardDescription>
                        </div>
                        <FeatureInfo 
                            title="About Soil Gas Analyzer"
                            description="This scientific tool simulates the composition of gases within the air of a specific soil type. Enter a soil name (e.g., 'Black Cotton Soil'), and the AI will provide a chart showing the typical percentages of major gases like Nitrogen, Oxygen, and Carbon Dioxide, which is crucial for understanding soil aeration and microbial activity."
                        />
                    </div>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <form action={gasAnalysisFormAction} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="soilName">Soil Name</Label>
                            <Input id="soilName" name="soilName" placeholder="e.g., Black Cotton Soil" aria-describedby="soil-name-error"/>
                            {gasAnalysisState.errors?.soilName && <p id="soil-name-error" className="text-sm text-destructive">{gasAnalysisState.errors.soilName[0]}</p>}
                        </div>
                        <GasAnalysisSubmitButton />
                    </form>
                    <div className="border rounded-lg p-4">
                        <h4 className="font-semibold mb-3">Gas Composition Report</h4>
                        {!gasAnalysisState.result && !gasAnalysisState.message ? (
                            <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-full py-10">
                                <Bot className="h-10 w-10 mb-4" />
                                <p className="font-semibold">Awaiting Soil Name</p>
                                <p className="text-sm">Enter a soil name to analyze its typical gas composition.</p>
                            </div>
                        ) : gasAnalysisState.result ? (
                            <div className="h-60 w-full animate-in fade-in-50">
                                <ResponsiveContainer width="100%" height="100%">
                                    <RechartsBarChart data={gasAnalysisState.result.composition} layout="vertical" margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                                        <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                                        <XAxis type="number" unit="%" />
                                        <YAxis dataKey="gasName" type="category" width={80} />
                                        <Tooltip
                                            contentStyle={{
                                                background: "hsl(var(--card))",
                                                border: "1px solid hsl(var(--border))",
                                                borderRadius: "var(--radius)"
                                            }}
                                            cursor={{ fill: 'hsl(var(--muted))' }}
                                        />
                                        <Bar dataKey="percentage" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                                    </RechartsBarChart>
                                </ResponsiveContainer>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center text-center text-destructive h-full py-10">
                                <AlertCircle className="h-10 w-10 mb-4" />
                                <p className="font-semibold">Analysis Failed</p>
                                <p className="text-sm">{gasAnalysisState.message}</p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
        <CropDetailsDialog
            crop={selectedCrop}
            isOpen={isDialogOpen}
            onOpenChange={setIsDialogOpen}
        />
    </DashboardLayout>
  );
}
