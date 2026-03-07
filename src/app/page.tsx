'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { FarmerLogo } from '@/components/icons/FarmerLogo';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { ArrowRight } from 'lucide-react';

export default function WelcomePage() {
    const bgImage = PlaceHolderImages.find(p => p.id === 'login-background');

    return (
        <div className="relative flex min-h-screen flex-col items-center justify-center">
            {bgImage && (
                <Image
                    src={bgImage.imageUrl}
                    alt={bgImage.description}
                    fill
                    priority
                    className="absolute inset-0 -z-10 h-full w-full object-cover brightness-50"
                    data-ai-hint={bgImage.imageHint}
                />
            )}

            <Card className="w-full max-w-md bg-background/80 backdrop-blur-sm text-center shadow-2xl animate-in fade-in-50 zoom-in-95">
                <CardContent className="p-10">
                    <FarmerLogo className="mx-auto h-24 w-24 text-primary" />
                    <h1 className="mt-4 text-4xl font-bold tracking-tight text-primary font-headline">
                        CropScout Pro
                    </h1>
                    <p className="mt-2 text-lg text-muted-foreground">
                        Your AI-Powered Agricultural Partner
                    </p>
                    <Button className="mt-8 w-full" size="lg" asChild>
                        <Link href="/home">
                            Start Exploring <ArrowRight className="ml-2" />
                        </Link>
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}
