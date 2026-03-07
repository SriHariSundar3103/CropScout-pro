
'use client';
import { useActionState, useState, useTransition } from "react";
import { useFormStatus } from 'react-dom';
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MapPin, Phone, Leaf, Loader2, BookOpen, Search, AlertCircle, Bot, Bug } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { handleGetRemedyDetails, handleNaturalRemedySuggestion, NaturalRemedyState } from "@/app/actions";
import { RemedyDetailsOutput } from "@/ai/flows/remedy-details-flow";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FeatureInfo } from "@/components/feature/feature-info";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { BarChart, ResponsiveContainer, XAxis, YAxis, Bar, Tooltip, Cell } from "recharts";

const doctors = [
  {
    name: "Dr. Anjali Sharma",
    specialization: "Crop Pathology",
    location: "Pune, Maharashtra",
    avatar: "https://picsum.photos/seed/doc1/40/40"
  },
  {
    name: "Dr. Vikram Singh",
    specialization: "Soil Science",
    location: "Ludhiana, Punjab",
    avatar: "https://picsum.photos/seed/doc2/40/40"
  },
  {
    name: "Dr. Priya Desai",
    specialization: "Horticulture",
    location: "Bengaluru, Karnataka",
    avatar: "https://picsum.photos/seed/doc3/40/40"
  },
    {
    name: "Dr. Rajesh Kumar",
    specialization: "Agronomy",
    location: "Hisar, Haryana",
    avatar: "https://picsum.photos/seed/doc4/40/40"
  },
];

const naturalRemedies = [
    { name: "Neem Oil Spray", description: "Effective against a wide range of pests like aphids and mites." },
    { name: "Panchagavya", description: "An organic fertilizer that promotes growth and immunity in plants." },
    { name: "Turmeric Spray", description: "A natural fungicide to control powdery mildew and other fungal diseases." },
];

function RemedyDetailsDialog({ remedyName, remedyDescription }: { remedyName: string, remedyDescription?: string }) {
    const [isOpen, setIsOpen] = useState(false);
    const [details, setDetails] = useState<RemedyDetailsOutput | null>(null);
    const [isPending, startTransition] = useTransition();

    const onOpen = (open: boolean) => {
        if(open && !details) {
            startTransition(async () => {
                const result = await handleGetRemedyDetails({ remedyName });
                setDetails(result);
            });
        }
        setIsOpen(open);
    }

    return (
        <Dialog open={isOpen} onOpenChange={onOpen}>
            <DialogTrigger asChild>
                <li className="cursor-pointer group flex items-start gap-3">
                    <BookOpen className="h-5 w-5 mt-0.5 text-primary/70"/>
                    <div>
                        <p className="font-semibold group-hover:text-primary transition-colors">{remedyName}</p>
                        {remedyDescription && <p className="text-sm text-muted-foreground">{remedyDescription}</p>}
                    </div>
                </li>
            </DialogTrigger>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2"><BookOpen /> {remedyName} Details</DialogTitle>
                    <DialogDescription>AI-generated guide on preparation and usage.</DialogDescription>
                </DialogHeader>
                <div className="py-4 max-h-[60vh] overflow-y-auto">
                    {isPending ? (
                        <div className="flex items-center justify-center h-40">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                    ) : details ? (
                        <div className="space-y-6 animate-in fade-in-50">
                            <div>
                                <h3 className="font-semibold text-lg text-primary mb-2">Description</h3>
                                <p className="text-sm text-muted-foreground">{details.description}</p>
                            </div>
                            <Separator />
                            <div>
                                <h3 className="font-semibold text-lg text-primary mb-2">How to Prepare</h3>
                                <div className="prose prose-sm max-w-none text-muted-foreground whitespace-pre-wrap">{details.howToPrepare}</div>
                            </div>
                            <Separator />
                             <div>
                                <h3 className="font-semibold text-lg text-primary mb-2">How to Use</h3>
                                <div className="prose prose-sm max-w-none text-muted-foreground whitespace-pre-wrap">{details.howToUse}</div>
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
    );
}

function SuggestRemediesButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending} className="w-full">
            {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Search className="mr-2 h-4 w-4" />}
            {pending ? 'Searching...' : 'Find Remedies'}
        </Button>
    );
}


export default function FarmDoctorPage() {
  const { toast } = useToast();
  const initialRemedyState: NaturalRemedyState = { message: undefined, errors: {}, result: undefined };
  const [remedyState, remedyFormAction] = useActionState(handleNaturalRemedySuggestion, initialRemedyState);
  const chartColors = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))", "hsl(var(--chart-5))"];


  return (
    <DashboardLayout pageTitle="Farm Doctor">
      <div className="space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
              <Card>
                  <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                            <CardTitle>Agricultural Specialists</CardTitle>
                            <CardDescription>Connect with experts for your farming needs.</CardDescription>
                        </div>
                        <FeatureInfo 
                            title="About Agricultural Specialists"
                            description="This section provides a directory of agricultural specialists. You can find experts in fields like Crop Pathology, Soil Science, and Horticulture. This feature is designed to help you connect with a professional for expert consultation."
                        />
                    </div>
                  </CardHeader>
                  <CardContent>
                      <Table>
                          <TableHeader>
                              <TableRow>
                                  <TableHead>Doctor</TableHead>
                                  <TableHead>Specialization</TableHead>
                                  <TableHead>Location</TableHead>
                                  <TableHead className="text-right">Action</TableHead>
                              </TableRow>
                          </TableHeader>
                          <TableBody>
                              {doctors.map((doc) => (
                                  <TableRow key={doc.name}>
                                      <TableCell>
                                          <div className="flex items-center gap-3">
                                              <Avatar className="h-9 w-9">
                                                  <AvatarImage src={doc.avatar} alt={doc.name} />
                                                  <AvatarFallback>{doc.name.charAt(0)}</AvatarFallback>
                                              </Avatar>
                                              <span className="font-medium">{doc.name}</span>
                                          </div>
                                      </TableCell>
                                      <TableCell>{doc.specialization}</TableCell>
                                      <TableCell>{doc.location}</TableCell>
                                      <TableCell className="text-right">
                                          <Button variant="outline" size="sm">
                                              <Phone className="mr-2 h-4 w-4" />
                                              Contact
                                          </Button>
                                      </TableCell>
                                  </TableRow>
                              ))}
                          </TableBody>
                      </Table>
                  </CardContent>
              </Card>
          </div>

          <div className="space-y-8">
              <Card>
                  <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                            <CardTitle className="flex items-center gap-2"><Leaf />Natural Remedies</CardTitle>
                            <CardDescription>Traditional and organic solutions for your farm.</CardDescription>
                        </div>
                        <FeatureInfo 
                            title="About Natural Remedies"
                            description="This section provides a curated list of well-known natural and organic remedies like Neem Oil and Panchagavya. Click on any remedy to open a detailed, AI-generated guide on how to prepare and use it effectively on your farm."
                        />
                    </div>
                  </CardHeader>
                  <CardContent>
                     <ul className="space-y-4">
                         {naturalRemedies.map(remedy => (
                           <RemedyDetailsDialog key={remedy.name} remedyName={remedy.name} remedyDescription={remedy.description} />
                         ))}
                      </ul>
                  </CardContent>
              </Card>
          </div>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                    <CardTitle className="flex items-center gap-2"><Bug /> Natural Remedy Suggester</CardTitle>
                    <CardDescription>Enter a plant disease to get AI-powered natural and Siddha medicine suggestions.</CardDescription>
                </div>
                <FeatureInfo 
                    title="About Natural Remedy Suggester"
                    description="If you know the name of a specific plant disease, enter it here. The AI will search its knowledge base to suggest a list of relevant natural and traditional (Siddha) remedies that can be used to treat it. You can then click on a suggestion to get detailed preparation instructions."
                />
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <form action={remedyFormAction} className="space-y-4">
                  <div className="space-y-2">
                      <Label htmlFor="diseaseName">Disease Name</Label>
                      <Input id="diseaseName" name="diseaseName" placeholder="e.g., Leaf Blight" aria-describedby="disease-name-error"/>
                      {remedyState.errors?.diseaseName && <p id="disease-name-error" className="text-sm text-destructive">{remedyState.errors.diseaseName[0]}</p>}
                  </div>
                  <SuggestRemediesButton />
              </form>
              <div className="border rounded-lg p-4">
                  <h4 className="font-semibold mb-3">AI Suggestions</h4>
                   {!remedyState.result && !remedyState.message ? (
                      <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-full py-10">
                          <Bot className="h-10 w-10 mb-4" />
                          <p>Awaiting disease name to suggest remedies.</p>
                      </div>
                  ) : remedyState.result ? (
                      <div className="space-y-4 animate-in fade-in-50">
                          <div className="h-40 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={remedyState.result.suggestions} layout="vertical" margin={{ left: 80, right: 20 }}>
                                    <XAxis type="number" hide />
                                    <YAxis dataKey="name" type="category" width={80} tickLine={false} axisLine={false} fontSize={12} />
                                    <Tooltip
                                        contentStyle={{
                                            background: "hsl(var(--card))",
                                            border: "1px solid hsl(var(--border))",
                                            borderRadius: "var(--radius)"
                                        }}
                                        cursor={{ fill: 'hsl(var(--muted))' }}
                                        formatter={(value) => [`${value}%`, 'Effectiveness']}
                                    />
                                    <Bar dataKey="effectiveness" radius={[0, 4, 4, 0]}>
                                        {remedyState.result.suggestions.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={chartColors[index % chartColors.length]} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                          </div>
                          <Separator />
                          <ul className="space-y-4 max-h-40 overflow-y-auto">
                              {remedyState.result.suggestions.map((item, index) => (
                                 <RemedyDetailsDialog key={index} remedyName={item.name} remedyDescription={item.description}/>
                              ))}
                          </ul>
                      </div>
                  ) : (
                      <div className="flex flex-col items-center justify-center text-center text-destructive h-full py-10">
                          <AlertCircle className="h-10 w-10 mb-4" />
                          <p className="font-semibold">Could not get suggestions.</p>
                          <p className="text-sm">{remedyState.message}</p>
                      </div>
                  )}
              </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
