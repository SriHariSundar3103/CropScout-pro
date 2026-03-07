
'use client';
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAppContext } from "@/context/app-context";
import { Download, Printer, Leaf, Sprout, Newspaper } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { FeatureInfo } from "@/components/feature/feature-info";

export default function DownloadPage() {
    const { reportData } = useAppContext();

    const handlePrint = () => {
        window.print();
    }

    const hasData = Object.values(reportData).some(data => data !== undefined);

    return (
        <DashboardLayout pageTitle="Download Report">
            <style>
                {`
                    @media print {
                        body * {
                            visibility: hidden;
                        }
                        #printable-area, #printable-area * {
                            visibility: visible;
                        }
                        #printable-area {
                            position: absolute;
                            left: 0;
                            top: 0;
                            width: 100%;
                        }
                        .no-print {
                            display: none;
                        }
                    }
                `}
            </style>

            <Card className="no-print">
                <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                            <CardTitle className="flex items-center gap-2">
                                <Download />
                                Download Consolidated Report
                            </CardTitle>
                            <CardDescription>
                                All your generated analysis results are consolidated here. Click the button to print or save the report as a PDF.
                            </CardDescription>
                        </div>
                        <FeatureInfo 
                            title="About Downloadable Reports"
                            description="This page aggregates all the AI-generated reports and analyses you've created across the application. When you use features like 'Soil Analysis' or 'Crop Recommendation', the results are collected here. You can then print this consolidated report or save it as a PDF for your records, providing a comprehensive overview of your farm's status."
                        />
                    </div>
                </CardHeader>
                <CardContent>
                    <Button onClick={handlePrint} disabled={!hasData} className="w-full md:w-auto">
                        <Printer className="mr-2 h-4 w-4" />
                        Print or Save as PDF
                    </Button>
                    {!hasData && <p className="text-sm text-muted-foreground mt-4">No data has been generated yet. Please use the analysis tools on other pages first.</p>}
                </CardContent>
            </Card>

            <div id="printable-area" className="mt-8 bg-white text-black p-8 rounded-lg shadow-lg">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-primary">CropScout Pro - Consolidated Report</h1>
                    <p className="text-muted-foreground">Generated on: {new Date().toLocaleDateString()}</p>
                </div>
                
                {reportData.soilCondition && (
                    <section className="mb-8 page-break-before">
                        <h2 className="text-2xl font-semibold border-b-2 border-primary pb-2 mb-4 flex items-center gap-2"><Leaf/> Soil Condition Analysis</h2>
                        <div className="grid grid-cols-2 gap-4">
                            <p><strong>Soil Type:</strong> {reportData.soilCondition.soilType}</p>
                            <p><strong>Texture:</strong> {reportData.soilCondition.texture}</p>
                        </div>
                        <h3 className="text-lg font-semibold mt-4 mb-2">Key Characteristics:</h3>
                        <ul className="list-disc list-inside space-y-1">
                            {reportData.soilCondition.characteristics.map((char, index) => (
                                <li key={index} className={cn(char.isPositive ? 'text-green-700' : 'text-red-700')}>
                                    <strong>{char.characteristic}:</strong> {char.description}
                                </li>
                            ))}
                        </ul>
                    </section>
                )}

                {reportData.cropRecommendations && (
                    <section className="mb-8 page-break-before">
                        <h2 className="text-2xl font-semibold border-b-2 border-primary pb-2 mb-4 flex items-center gap-2"><Sprout /> Crop Recommendations</h2>
                        <div className="space-y-4">
                            {reportData.cropRecommendations.recommendations.map((rec, index) => (
                                <div key={index} className="p-4 border rounded-md">
                                    <h3 className="font-bold text-lg">{rec.cropName}</h3>
                                    <p><strong>Sowing Season:</strong> {rec.sowingSeason}</p>
                                    <p><strong>Reasoning:</strong> {rec.reasoning}</p>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {reportData.pestAndDiseaseNews && (
                    <section className="page-break-before">
                        <h2 className="text-2xl font-semibold border-b-2 border-primary pb-2 mb-4 flex items-center gap-2"><Newspaper /> Pest & Disease News</h2>
                        <div className="space-y-4">
                            {reportData.pestAndDiseaseNews.news.map((item, index) => (
                                <div key={index} className="p-4 border rounded-md">
                                    <h3 className="font-bold text-lg">{item.headline}</h3>
                                    <p>{item.summary}</p>
                                </div>
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </DashboardLayout>
    );
}
