
'use client';
import { useState, useRef, useEffect, useCallback } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, Scan, Video, XCircle, CheckCircle, Bot } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { handleLiveDiagnosis } from '@/app/actions';
import type { LiveVideoAnalysisOutput } from '@/ai/flows/live-video-analysis-flow';
import { cn } from '@/lib/utils';
import { Badge } from '../ui/badge';
import { FeatureInfo } from './feature-info';

const FRAME_INTERVAL = 2000; // 2 seconds
const FRAME_COUNT = 3;

export function LiveScanner() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<LiveVideoAnalysisOutput | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scannerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (isDialogOpen) {
      const getCameraPermission = async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
          setHasCameraPermission(true);

          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        } catch (error) {
          console.error('Error accessing camera:', error);
          setHasCameraPermission(false);
          toast({
            variant: 'destructive',
            title: 'Camera Access Denied',
            description: 'Please enable camera permissions in your browser settings.',
          });
        }
      };
      getCameraPermission();
    } else {
      // Stop camera stream when dialog is closed
      const stream = videoRef.current?.srcObject as MediaStream;
      stream?.getTracks().forEach((track) => track.stop());
    }
  }, [isDialogOpen, toast]);

  const captureFrames = useCallback(async (): Promise<string[]> => {
    return new Promise((resolve) => {
      const frames: string[] = [];
      const video = videoRef.current;
      const canvas = canvasRef.current;

      if (!video || !canvas) {
        resolve([]);
        return;
      }

      const context = canvas.getContext('2d');
      if (!context) {
        resolve([]);
        return;
      }

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      let capturedCount = 0;
      const interval = setInterval(() => {
        if (capturedCount >= FRAME_COUNT) {
          clearInterval(interval);
          resolve(frames);
          return;
        }

        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUri = canvas.toDataURL('image/jpeg', 0.8);
        frames.push(dataUri);
        capturedCount++;
      }, 500); // capture 3 frames over 1.5 seconds
    });
  }, []);

  const startScan = useCallback(async () => {
    setIsScanning(true);
    setScanResult(null);

    try {
      const frames = await captureFrames();
      if(frames.length === 0) {
        throw new Error("Could not capture frames from video.");
      }
      const result = await handleLiveDiagnosis(frames);
      setScanResult(result);
    } catch (error) {
      console.error('Scan failed:', error);
      toast({
        variant: 'destructive',
        title: 'Scan Failed',
        description: 'The AI could not analyze the video feed. Please try again.',
      });
    } finally {
      setIsScanning(false);
    }
  }, [captureFrames, toast]);

  const handleOpenChange = (open: boolean) => {
    setIsDialogOpen(open);
    if (!open) {
      setIsScanning(false);
      setScanResult(null);
    }
  };

  return (
    <>
      <Card
        className="bg-background/80 backdrop-blur-sm cursor-pointer hover:border-primary transition-colors h-full"
        onClick={() => handleOpenChange(true)}
      >
        <CardHeader>
            <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                    <CardTitle className="flex items-center gap-2">
                        <Video className="h-5 w-5" />
                        Live Disease Scanner
                    </CardTitle>
                    <CardDescription>
                        Use your camera to identify plant diseases in real-time, like Google Lens.
                    </CardDescription>
                </div>
                <FeatureInfo 
                    title="About Live Disease Scanner"
                    description="This feature turns your device's camera into a powerful diagnostic tool. Simply point your camera at a plant, and the AI will analyze the live video feed to identify the plant, detect potential diseases or pests, and provide an instant diagnosis and treatment recommendation."
                />
            </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-full rounded-lg border-2 border-dashed aspect-video">
            <Scan className="h-12 w-12 mb-4 text-primary" />
            <p className="font-semibold">Click to start scanning</p>
            <p className="text-sm">Allow camera access to begin.</p>
          </div>
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={handleOpenChange}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Live Plant Scanner</DialogTitle>
            <DialogDescription>Point your camera at a plant. The AI will analyze it for diseases.</DialogDescription>
          </DialogHeader>

          <div className="relative aspect-video w-full overflow-hidden rounded-md border bg-muted">
            <video ref={videoRef} className="h-full w-full object-cover" autoPlay muted playsInline />
            <canvas ref={canvasRef} className="hidden" />

            {hasCameraPermission === false && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 text-white p-4">
                <XCircle className="h-10 w-10 text-destructive mb-2" />
                <h3 className="font-bold text-lg">Camera Access Denied</h3>
                <p className="text-center text-sm">Please enable camera permissions in your browser to use the scanner.</p>
              </div>
            )}
             {isScanning && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm">
                    <Loader2 className="h-10 w-10 animate-spin text-primary" />
                    <p className="mt-4 text-lg font-semibold text-white">Scanning...</p>
                </div>
            )}
            {scanResult && !isScanning && (
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4 text-white">
                    {scanResult.identification.isPlant ? (
                        <>
                            <h3 className="text-xl font-bold">{scanResult.identification.commonName}</h3>
                            <p className="text-sm italic">{scanResult.identification.latinName}</p>
                            <div className="mt-2 flex items-center gap-2">
                                <Badge variant={scanResult.diagnosis.isHealthy ? 'default' : 'destructive'} className={cn(scanResult.diagnosis.isHealthy ? 'bg-green-600' : 'bg-amber-600')}>
                                    {scanResult.diagnosis.isHealthy ? 'Healthy' : 'Needs Attention'}
                                </Badge>
                                {!scanResult.diagnosis.isHealthy && <p className="font-semibold">{scanResult.diagnosis.disease} ({Math.round(scanResult.diagnosis.confidence * 100)}%)</p>}
                            </div>
                             {!scanResult.diagnosis.isHealthy && <p className="text-xs mt-2">{scanResult.recommendation}</p>}
                        </>
                    ) : (
                        <div className="flex items-center gap-2">
                            <Bot className="h-5 w-5"/>
                            <p>No plant detected. Please try again.</p>
                        </div>
                    )}
                </div>
            )}
          </div>

          <DialogFooter>
            <Button
              onClick={startScan}
              disabled={!hasCameraPermission || isScanning}
              className="w-full"
              size="lg"
            >
              {isScanning ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Scan className="mr-2 h-4 w-4" />
                  {scanResult ? 'Scan Again' : 'Start Scan'}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
