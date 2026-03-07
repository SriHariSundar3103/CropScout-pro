
'use client';

import { useState, useTransition } from 'react';
import { useLoadScript, GoogleMap, Marker } from '@react-google-maps/api';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { handleGetEnvironmentalData } from '../actions';
import { Loader2, AlertCircle, Bot, Droplets, Thermometer, Sprout, Key, MapPin } from 'lucide-react';
import type { EnvironmentalDataOutput } from '../definitions';
import { FeatureInfo } from '@/components/feature/feature-info';

const GmapsLibraries: ("drawing" | "places" | "geometry" | "visualization")[] = [];

const MissingApiKey = () => (
    <div className="flex flex-col items-center justify-center h-full text-center p-8 bg-card rounded-lg border">
        <div className="max-w-md mx-auto">
            <Key className="h-12 w-12 mb-4 text-destructive mx-auto" />
            <h3 className="text-xl font-bold text-destructive">Google Maps API Key is Missing</h3>
            <p className="mt-2 text-muted-foreground">
                To enable this feature, you need to provide a Google Maps API key.
            </p>
            <div className="mt-6 text-left text-sm w-full">
                <p className="font-semibold text-foreground">Please follow these steps:</p>
                <ol className="list-decimal list-inside mt-2 space-y-1 text-muted-foreground">
                    <li>Create a file named <code className="font-mono bg-muted p-1 rounded">.env</code> in your project's root directory.</li>
                    <li>Add the following line, replacing `YOUR_API_KEY` with your actual key from Google Cloud:</li>
                </ol>
                <pre className="bg-muted text-foreground p-3 rounded-md mt-2 font-mono text-xs overflow-x-auto">
                    <code>NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=YOUR_API_KEY</code>
                </pre>
                <p className="mt-3 text-xs text-muted-foreground">
                    Note: Ensure the "Maps JavaScript API" is enabled in your Google Cloud project.
                </p>
            </div>
        </div>
    </div>
);

export default function MapAnalysisPage() {
    const [map, setMap] = useState<google.maps.Map | null>(null);
    const [clickedPosition, setClickedPosition] = useState<google.maps.LatLng | null>(null);
    const [analysis, setAnalysis] = useState<EnvironmentalDataOutput | null>(null);
    const [isAnalyzing, startTransition] = useTransition();

    const googleMapsApiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "";

    const { isLoaded, loadError } = useLoadScript({
        googleMapsApiKey,
        libraries: GmapsLibraries,
    });

    const onMapClick = (e: google.maps.MapMouseEvent) => {
        if (e.latLng && !isAnalyzing) {
            setClickedPosition(e.latLng);
            setAnalysis(null);
            startTransition(async () => {
                const result = await handleGetEnvironmentalData({
                    latitude: e.latLng!.lat(),
                    longitude: e.latLng!.lng(),
                });
                setAnalysis(result);
            });
        }
    };
    
    const renderMapContent = () => {
        if (!googleMapsApiKey) {
            return <MissingApiKey />;
        }
        
        if (loadError) {
            return <div className="flex items-center justify-center h-full text-destructive"><AlertCircle className="mr-2"/> Error loading maps. Please check your API key and network connection.</div>;
        }

        if (!isLoaded) {
            return (
                <div className="flex items-center justify-center h-full">
                    <Loader2 className="h-8 w-8 animate-spin" />
                    <p className="ml-2">Loading Map...</p>
                </div>
            );
        }
        
        return (
            <GoogleMap
                mapContainerStyle={{ width: '100%', height: '100%', borderRadius: '0.5rem' }}
                center={{ lat: 20.5937, lng: 78.9629 }}
                zoom={5}
                onLoad={setMap}
                onClick={onMapClick}
                options={{
                    fullscreenControl: false,
                    streetViewControl: false,
                    mapTypeControl: true,
                }}
            >
                {clickedPosition && <Marker position={clickedPosition} />}
            </GoogleMap>
        );
    };

    return (
        <DashboardLayout pageTitle="Map Analysis">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[calc(100vh-100px)]">
                <div className="lg:col-span-2 h-full">
                     {renderMapContent()}
                </div>
                <div className="lg:col-span-1 h-full overflow-hidden">
                    <Card className="h-full flex flex-col">
                        <CardHeader>
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex-1">
                                    <CardTitle>Location Analysis</CardTitle>
                                    <CardDescription>Click anywhere on the map to get AI-generated environmental data for that point.</CardDescription>
                                </div>
                                <FeatureInfo 
                                    title="About Map Analysis"
                                    description="This interactive map allows you to perform on-the-fly environmental analysis for any location. Simply click anywhere on the map, and the AI will provide simulated data for the temperature, water availability, and soil quality at that specific point. It's a quick way to get a high-level overview of conditions in any area of interest."
                                />
                            </div>
                        </CardHeader>
                        <CardContent className="flex-1 overflow-y-auto">
                             {isAnalyzing ? (
                                <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-full py-20">
                                    <Loader2 className="h-12 w-12 mb-4 animate-spin text-primary" />
                                    <p className="font-semibold">Analyzing location...</p>
                                </div>
                            ) : analysis ? (
                                <div className="space-y-6 animate-in fade-in-50 pr-2">
                                     <section>
                                        <h3 className="font-semibold flex items-center gap-2 mb-2 text-lg"><MapPin /> {analysis.city}, {analysis.state}</h3>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className='flex flex-col items-center justify-center gap-2 rounded-lg border p-4'>
                                                <Thermometer className='h-8 w-8 text-primary' />
                                                <p className='text-sm font-medium'>Temperature</p>
                                                <p className='text-3xl font-bold'>{analysis.temperature}°C</p>
                                            </div>
                                             <div className='flex flex-col items-center justify-center gap-2 rounded-lg border p-4'>
                                                <Droplets className='h-8 w-8 text-primary' />
                                                <p className='text-sm font-medium'>Water Availability</p>
                                                <p className='text-3xl font-bold'>{analysis.waterAvailability}/100</p>
                                            </div>
                                             <div className='flex flex-col items-center justify-center gap-2 rounded-lg border p-4 col-span-2'>
                                                <Sprout className='h-8 w-8 text-primary' />
                                                <p className='text-sm font-medium'>Soil Quality</p>
                                                <p className='text-3xl font-bold'>{analysis.soilQuality}/100</p>
                                            </div>
                                        </div>
                                    </section>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-full py-20">
                                    <Bot className="h-12 w-12 mb-4" />
                                    <p>Click on the map to analyze a location.</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </DashboardLayout>
    );
}
