
'use client';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { BrainCircuit } from "lucide-react";
import { LiveScanner } from "@/components/feature/live-scanner";
import { SoilScanner } from "@/components/feature/soil-scanner";
import { SatelliteImagery } from "@/components/feature/satellite-imagery";
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { motion } from 'framer-motion';
import { FeatureInfo } from '@/components/feature/feature-info';

const WelcomeBanner = () => {
    const bgImage = PlaceHolderImages.find(p => p.id === 'login-background');
    const router = useRouter(); 
    
    return (
        <Card className="relative w-full h-80 overflow-hidden">
            {bgImage && (
                <Image
                    src={bgImage.imageUrl}
                    alt={bgImage.description}
                    fill
                    priority
                    className="object-cover brightness-50"
                    data-ai-hint={bgImage.imageHint}
                />
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-black/30" />
            <CardContent className="relative z-10 flex flex-col items-center justify-center h-full text-center text-white p-6">
                <motion.h2 
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    className="text-4xl font-bold font-headline"
                >
                    Welcome to Your Farm Dashboard
                </motion.h2>
                <motion.p 
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
                    className="mt-2 text-lg text-gray-200"
                >
                    Let's get started with smart farming.
                </motion.p>
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.4, ease: "easeOut" }}
                >
                    <Button className="mt-6" size="lg" onClick={() => router.push('/simulator')}>
                        <BrainCircuit className="mr-2"/>
                        Start Simulating
                    </Button>
                </motion.div>
            </CardContent>
        </Card>
    );
};

export default function HomePage() {
  return (
    <DashboardLayout pageTitle="Home">
        <div className="grid grid-cols-1 gap-6">
            <WelcomeBanner />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <SatelliteImagery />
                <LiveScanner />
                <SoilScanner />
            </div>

        </div>
    </DashboardLayout>
  );
}
