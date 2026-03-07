
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Map } from 'lucide-react';
import { FeatureInfo } from './feature-info';

export function SatelliteImagery() {
    return (
        <a 
            href="https://www.google.com/maps" 
            target="_blank" 
            rel="noopener noreferrer"
        >
            <Card className="bg-background/80 backdrop-blur-sm cursor-pointer hover:border-primary transition-colors h-full">
                <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                            <CardTitle className="flex items-center justify-between">
                                <div className='flex items-center gap-2'>
                                     <Map />
                                     Explore on Google Maps
                                </div>
                            </CardTitle>
                            <CardDescription>Click here to open Google Maps. You can view satellite imagery, terrain, and explore your farmland in detail.</CardDescription>
                        </div>
                        <FeatureInfo 
                            title="About Google Maps Integration"
                            description="This feature provides a direct link to Google Maps, a powerful tool for geographical exploration. By clicking this card, you can open Google Maps in a new tab to view high-resolution satellite imagery, analyze terrain, measure distances, and get a detailed look at your farmland and the surrounding area."
                        />
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-48 rounded-lg border-2 border-dashed bg-muted/50">
                        <Map className="h-12 w-12 mb-4 text-primary" />
                        <p className="font-semibold">Visit Google Maps</p>
                        <p className="text-sm">Opens in a new tab.</p>
                    </div>
                </CardContent>
            </Card>
        </a>
    );
}
