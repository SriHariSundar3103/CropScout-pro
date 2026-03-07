
'use client';

import { useEffect, useState, useTransition } from "react";
import { handleGetCropDetails } from "@/app/actions";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { CropDetailsOutput } from "@/ai/flows/crop-details-flow";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Loader2, AreaChart, Clock, CircleDollarSign, Droplet, Info } from "lucide-react";

export function CropDetailsDialog({ crop, isOpen, onOpenChange }: { crop: {cropName: string} | null, isOpen: boolean, onOpenChange: (open: boolean) => void }) {
  const [analysisResult, setAnalysisResult] = useState<CropDetailsOutput | null>(null);
  const [isAnalysisPending, startAnalysisTransition] = useTransition();
  const [area, setArea] = useState("");

  useEffect(() => {
    if (!isOpen) {
      setAnalysisResult(null);
      setArea("");
    }
  }, [isOpen]);
  
  const handleAnalysis = async () => {
    if (!crop || !area) return;

    startAnalysisTransition(async () => {
      const result = await handleGetCropDetails({
        cropName: crop.cropName,
        areaInAcres: parseFloat(area),
      });
      setAnalysisResult(result);
    });
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Crop Analysis for {crop?.cropName}</DialogTitle>
          <DialogDescription>
            Enter your land area to calculate cost and water requirements.
          </DialogDescription>
        </DialogHeader>
        {!analysisResult && (
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="area">Area in Acres</Label>
              <Input
                id="area"
                type="number"
                placeholder="e.g., 2.5"
                value={area}
                onChange={(e) => setArea(e.target.value)}
              />
            </div>
          </div>
        )}

        {isAnalysisPending ? (
          <div className="flex items-center justify-center h-40">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : analysisResult ? (
          <div className="space-y-4 py-4 animate-in fade-in-50">
            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="rounded-lg border p-4">
                <Clock className="mx-auto h-8 w-8 text-primary mb-2" />
                <p className="text-sm text-muted-foreground">Duration</p>
                <p className="text-lg font-bold">{analysisResult.duration}</p>
              </div>
              <div className="rounded-lg border p-4">
                <CircleDollarSign className="mx-auto h-8 w-8 text-primary mb-2" />
                <p className="text-sm text-muted-foreground">Est. Cost</p>
                <p className="text-lg font-bold">{analysisResult.estimatedCost}</p>
              </div>
            </div>
            <div className="rounded-lg border p-4 text-center">
              <Droplet className="mx-auto h-8 w-8 text-primary mb-2" />
              <p className="text-sm text-muted-foreground">Total Water Needed</p>
              <p className="text-lg font-bold">{analysisResult.totalWaterNeeded}</p>
            </div>
            <p className="text-xs text-muted-foreground italic flex items-center gap-1.5">
              <Info className="h-3 w-3" />
              These are AI-generated estimates and may vary.
            </p>
          </div>
        ) : null}

        <DialogFooter>
          {analysisResult ? (
            <Button onClick={() => setAnalysisResult(null)}>Calculate Again</Button>
          ) : (
            <Button onClick={handleAnalysis} disabled={!area || isAnalysisPending}>
              {isAnalysisPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Calculating...
                </>
              ) : (
                <>
                  <AreaChart className="mr-2 h-4 w-4" />
                  Calculate
                </>
              )}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
