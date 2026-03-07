
'use client';

import { useState, useRef, useEffect } from 'react';
import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Bell, CloudRain, Save, Smartphone, Sun, Thermometer, Trash2, Calendar, Search, Bot, AlertCircle, Bug, Wind, CheckCircle, MapPin, Loader2 } from "lucide-react";
import { useToast } from '@/hooks/use-toast';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { IndianStatesAndDistricts } from '@/lib/india-states-districts';
import { handleDisorderReport } from '../actions';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { useAppContext } from '@/context/app-context';
import { FeatureInfo } from '@/components/feature/feature-info';

const initialAlerts = [
    {
      id: 1,
      type: "High Temperature",
      condition: "> 35°C",
      message: "High temperature warning: 36°C recorded.",
      time: "2 hours ago",
    },
    {
      id: 2,
      type: "Rainfall",
      condition: "Rain expected",
      message: "Moderate rainfall expected in the next 3 hours.",
      time: "1 day ago",
    },
    {
      id: 3,
      type: "Low Temperature",
      condition: "< 15°C",
      message: "Low temperature alert: 14°C recorded overnight.",
      time: "3 days ago",
    },
];

function ReportSubmitButton() {
    const { pending } = useFormStatus();
    const { t } = useAppContext();
    return (
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Search className="mr-2 h-4 w-4" />}
        {pending ? t('generating_report') : t('get_disorder_report')}
      </Button>
    );
}

type Conditions = {
    temp: number;
    description: string;
    aqi: number;
};

export default function AlertsPage() {
    const { toast } = useToast();
    const { t } = useAppContext();
    const [alerts, setAlerts] = useState(initialAlerts.map(alert => ({
        ...alert,
        type: t(alert.type.toLowerCase().replace(/ /g, '_') as keyof ReturnType<typeof t>) || alert.type,
        message: t(alert.message.includes('High') ? 'high_temp_message' : alert.message.includes('Moderate') ? 'rainfall_message' : 'low_temp_message') || alert.message,
    })));
    
    const [reportState, reportFormAction] = useActionState(handleDisorderReport, { message: undefined, result: undefined, errors: undefined });
    const [selectedState, setSelectedState] = useState<string>('');
    const [selectedDistrict, setSelectedDistrict] = useState<string>('');
    const [districts, setDistricts] = useState<string[]>([]);

    const [isLoading, setIsLoading] = useState(false);
    const [conditions, setConditions] = useState<Conditions | null>(null);
    const [isAbnormal, setIsAbnormal] = useState(false);
    const audioRef = useRef<HTMLAudioElement | null>(null);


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
        // Pre-load the audio element.
        // This is safe to run on the server because it's inside a useEffect.
        if (typeof window !== 'undefined') {
          audioRef.current = new Audio('/alert-sound.mp3');
        }
    }, []);

    const handleCheckConditions = () => {
        setIsLoading(true);
        setConditions(null);
        setIsAbnormal(false);

        if (!navigator.geolocation) {
            toast({
                variant: 'destructive',
                title: t('geolocation_not_supported'),
                description: t('geolocation_not_supported_desc'),
            });
            setIsLoading(false);
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                // Simulate fetching data based on location
                setTimeout(() => {
                    const isUnusual = Math.random() > 0.7; // 30% chance of abnormal conditions
                    const fetchedConditions = {
                        temp: isUnusual ? 41 : 28,
                        description: isUnusual ? t('heatwave') : t('partly_cloudy'),
                        aqi: isUnusual ? 155 : 45,
                    };
                    setConditions(fetchedConditions);
                    if (isUnusual) {
                        setIsAbnormal(true);
                        toast({
                            variant: 'destructive',
                            title: t('abnormal_conditions_detected'),
                            description: t('abnormal_conditions_detected_desc'),
                        });
                        audioRef.current?.play();
                    }
                    setIsLoading(false);
                }, 1500);
            },
            (error) => {
                toast({
                    variant: 'destructive',
                    title: t('location_access_denied'),
                    description: t('location_access_denied_desc'),
                });
                setIsLoading(false);
                console.error('Geolocation Error:', error);
            }
        );
    };

    const clearAlerts = () => {
        setAlerts([]);
        toast({
            title: t('alerts_cleared'),
            description: t('alerts_cleared_desc'),
        });
    }
    
    const years = Array.from({ length: 15 }, (_, i) => new Date().getFullYear() - i);

  return (
    <DashboardLayout pageTitle={t('alerts_title')}>
      <div className="space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1 space-y-8">
                <Card>
                    <CardHeader>
                        <div className="flex items-start justify-between gap-4">
                            <div className='flex-1'>
                                <CardTitle className='flex items-center gap-2'><MapPin /> {t('live_environmental_check')}</CardTitle>
                                <CardDescription>{t('live_environmental_check_desc')}</CardDescription>
                            </div>
                            <FeatureInfo 
                                title="About Live Environmental Check"
                                description="This feature uses your browser's geolocation to fetch simulated real-time environmental data for your current location. It checks for abnormal conditions, such as high temperatures or poor air quality, and provides an immediate alert if any issues are detected."
                            />
                        </div>
                    </CardHeader>
                    <CardContent className='space-y-4'>
                        <Button onClick={handleCheckConditions} disabled={isLoading} className="w-full">
                            {isLoading ? (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                                <Search className="mr-2 h-4 w-4" />
                            )}
                            {isLoading ? t('checking') : t('check_live_conditions')}
                        </Button>
                        
                        {conditions && (
                            <div className='animate-in fade-in-50 space-y-4'>
                                {isAbnormal ? (
                                    <div className='rounded-lg border border-destructive bg-destructive/10 p-4 text-center'>
                                        <AlertCircle className="mx-auto h-10 w-10 text-destructive mb-2" />
                                        <p className="font-bold text-destructive">{t('abnormal_conditions_detected')}</p>
                                    </div>
                                ) : (
                                    <div className='rounded-lg border border-green-500 bg-green-500/10 p-4 text-center'>
                                        <CheckCircle className="mx-auto h-10 w-10 text-green-500 mb-2" />
                                        <p className="font-bold text-green-700">{t('conditions_are_normal')}</p>
                                    </div>
                                )}
                                <div className='space-y-3'>
                                    <div className='flex justify-between items-center text-sm'>
                                        <p className='flex items-center gap-2 text-muted-foreground'><Thermometer /> {t('temperature')}</p>
                                        <p className='font-bold'>{conditions.temp}°C ({conditions.description})</p>
                                    </div>
                                    <div className='flex justify-between items-center text-sm'>
                                        <p className='flex items-center gap-2 text-muted-foreground'><Wind /> {t('air_quality_aqi')}</p>
                                        <p className='font-bold'>{conditions.aqi}</p>
                                    </div>
                                    <Progress value={(conditions.aqi / 300) * 100} className="h-2" />
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            <div className="lg:col-span-2">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle>{t('recent_weather_alerts')}</CardTitle>
                            <CardDescription>{t('recent_weather_alerts_desc')}</CardDescription>
                        </div>
                        <Button variant="outline" size="sm" onClick={clearAlerts} disabled={alerts.length === 0}>
                            <Trash2 className="mr-2 h-4 w-4" />
                            {t('clear_log')}
                        </Button>
                    </CardHeader>
                    <CardContent>
                        {alerts.length > 0 ? (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                    <TableHead>{t('type')}</TableHead>
                                    <TableHead>{t('message')}</TableHead>
                                    <TableHead className="text-right">{t('time')}</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {alerts.map((alert) => (
                                    <TableRow key={alert.id}>
                                        <TableCell>
                                            <div className='flex items-center gap-2'>
                                                {alert.type.includes('High') && <Sun className='h-4 w-4 text-destructive'/>}
                                                {alert.type.includes('Low') && <Thermometer className='h-4 w-4 text-blue-500'/>}
                                                {alert.type.includes('Rain') && <CloudRain className='h-4 w-4 text-blue-400'/>}
                                                <span className="font-medium">{alert.type}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>{alert.message}</TableCell>
                                        <TableCell className="text-right text-muted-foreground">{alert.time}</TableCell>
                                    </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        ) : (
                            <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-64 border-2 border-dashed rounded-lg">
                                <Bell className="h-10 w-10 mb-4" />
                                <p className="font-semibold">{t('no_alerts_to_show')}</p>
                                <p className="text-sm">{t('no_alerts_to_show_desc')}</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>

        <Card>
            <CardHeader>
                <div className="flex items-start justify-between gap-4">
                    <div className='flex-1'>
                        <CardTitle className="flex items-center gap-2"><Calendar /> {t('historical_disorder_report')}</CardTitle>
                        <CardDescription>{t('historical_disorder_report_desc')}</CardDescription>
                    </div>
                    <FeatureInfo 
                        title="About Historical Disorder Report"
                        description="This AI-powered feature generates a report of common crop disorders (pests and diseases) that were likely prevalent in a specific Indian district during a selected year. It helps you understand historical trends and prepare for potential recurring issues."
                    />
                </div>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <form action={reportFormAction} className="space-y-4">
                     <div className="space-y-2">
                        <Label htmlFor="year">{t('year')}</Label>
                        <Select name="year">
                        <SelectTrigger id="year">
                            <SelectValue placeholder={t('select_a_year')} />
                        </SelectTrigger>
                        <SelectContent>
                            {years.map(y => (
                            <SelectItem key={y} value={String(y)}>{y}</SelectItem>
                            ))}
                        </SelectContent>
                        </Select>
                        {reportState.errors?.year && <p className="text-sm text-destructive">{reportState.errors.year[0]}</p>}
                    </div>
                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="report-state">{t('state')}</Label>
                            <Select name="state" value={selectedState} onValueChange={setSelectedState}>
                            <SelectTrigger id="report-state">
                                <SelectValue placeholder={t('select_a_state')} />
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
                            <Label htmlFor="report-district">{t('district')}</Label>
                            <Select name="district" value={selectedDistrict} onValueChange={setSelectedDistrict} disabled={!selectedState}>
                            <SelectTrigger id="report-district">
                                <SelectValue placeholder={t('select_a_district')} />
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

                <div className="border rounded-lg p-4">
                    <h4 className="font-semibold mb-3">{t('ai_generated_report')}</h4>
                    {!reportState.result && !reportState.message ? (
                        <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-full py-10">
                            <Bot className="h-10 w-10 mb-4" />
                            <p className="font-semibold">Awaiting Selection</p>
                            <p className="text-sm">Select a year and location to generate a report on historical crop disorders.</p>
                        </div>
                    ) : reportState.result ? (
                        <Accordion type="single" collapsible className="w-full animate-in fade-in-50 max-h-72 overflow-y-auto">
                            {reportState.result.report.map((item, index) => (
                                <AccordionItem value={`item-${index}`} key={index}>
                                    <AccordionTrigger className="text-base">
                                        <div className='flex items-center gap-2'>
                                            <Bug className="h-4 w-4" />
                                            {item.disorderName}
                                        </div>
                                    </AccordionTrigger>
                                    <AccordionContent className='space-y-3'>
                                        <p className="text-muted-foreground">{item.summary}</p>
                                        <div>
                                            <h5 className='font-semibold'>{t('affected_crops')}:</h5>
                                            <div className="mt-2 space-y-2">
                                                {item.affectedCrops.map((crop, cropIndex) => (
                                                    <div key={cropIndex} className="flex items-center space-x-2">
                                                        <Checkbox id={`crop-${index}-${cropIndex}`} checked readOnly/>
                                                        <Label htmlFor={`crop-${index}-${cropIndex}`} className="font-normal text-sm">{crop}</Label>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </AccordionContent>
                                </AccordionItem>
                            ))}
                        </Accordion>
                    ) : (
                        <div className="flex flex-col items-center justify-center text-center text-destructive h-full py-10">
                            <AlertCircle className="h-10 w-10 mb-4" />
                            <p className="font-semibold">{t('could_not_generate_report')}</p>
                            <p className="text-sm">{reportState.message}</p>
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
