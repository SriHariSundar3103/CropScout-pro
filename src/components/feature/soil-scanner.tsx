
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FileCheck } from 'lucide-react';
import Link from 'next/link';
import { FeatureInfo } from './feature-info';

export function SoilScanner() {
    return (
        <Link href="/soil-research?tab=soil" >
            <Card
                className="bg-background/80 backdrop-blur-sm cursor-pointer hover:border-primary transition-colors h-full"
            >
                <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                            <CardTitle className="flex items-center gap-2">
                                <FileCheck className="h-5 w-5" />
                                Soil Identifier
                            </CardTitle>
                            <CardDescription>
                                Upload an image of your soil to get an instant AI analysis.
                            </CardDescription>
                        </div>
                        <FeatureInfo 
                            title="About Soil Identifier"
                            description="This feature uses AI to analyze an image of your soil. Simply upload a clear photo of a soil sample, and the AI will identify the soil type, its texture, and a list of key characteristics. It will also indicate whether each characteristic is generally positive for farming, helping you understand your soil's health at a glance."
                        />
                    </div>
                </CardHeader>
                <CardContent>
                <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-full rounded-lg border-2 border-dashed aspect-video">
                    <FileCheck className="h-12 w-12 mb-4 text-primary" />
                    <p className="font-semibold">Click to analyze soil</p>
                    <p className="text-sm">Identify soil type and health.</p>
                </div>
                </CardContent>
            </Card>
        </Link>
    );
}
