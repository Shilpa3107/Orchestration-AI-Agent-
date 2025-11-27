"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Search, Info, Cpu, ChevronsRight, BrainCircuit, Activity, BarChart } from "lucide-react";
import { searchAgentAction, type FormState } from "@/app/actions";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";

const initialState: FormState = null;

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? (
        <>
          <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Processing...
        </>
      ) : (
        <>
          <Search className="mr-2 h-4 w-4" /> Search
        </>
      )}
    </Button>
  );
}

export default function Home() {
  const [state, formAction] = useActionState(searchAgentAction, initialState);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4 sm:p-8">
      <Card className="w-full max-w-2xl shadow-2xl animate-fade-in">
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="rounded-lg bg-primary p-3 text-primary-foreground">
                <BrainCircuit className="h-8 w-8" />
            </div>
            <div>
                <CardTitle className="text-2xl font-headline text-primary">CentrAlign AI Agent</CardTitle>
                <CardDescription>AI Agent Orchestration & Full-Stack Evaluation</CardDescription>
            </div>
          </div>
        </CardHeader>
        <form action={formAction}>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="query">Your Query</Label>
              <Input
                id="query"
                name="query"
                placeholder="e.g., how does hybrid search work?"
                required
              />
            </div>
            <div className="space-y-3">
              <Label>Search Mode</Label>
              <RadioGroup defaultValue="auto" name="mode" className="flex space-x-4">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="auto" id="auto" />
                  <Label htmlFor="auto">Auto-Planner</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="semantic" id="semantic" />
                  <Label htmlFor="semantic">Semantic</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="keyword" id="keyword" />
                  <Label htmlFor="keyword">Keyword</Label>
                </div>
              </RadioGroup>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col">
            <SubmitButton />
          </CardFooter>
        </form>

        {state && (
            <>
            <Separator className="my-4"/>
            <div className="px-6 pb-6">
                {state.error ? (
                    <div className="rounded-md border border-destructive/50 bg-destructive/10 p-4 text-center text-sm text-destructive">
                        <p>{state.error}</p>
                    </div>
                ) : (
                    <div className="space-y-6 animate-fade-in">
                        <div>
                            <h3 className="mb-2 text-lg font-semibold text-primary">Best Match</h3>
                            <div className="rounded-lg border bg-secondary/30 p-4 space-y-3">
                                <p className="text-foreground/90 leading-relaxed">{`"${state.best_match.text}"`}</p>
                                <div className="flex items-center justify-between text-sm">
                                    <Badge variant="secondary">Score: {state.best_match.score.toFixed(2)}</Badge>
                                    <Badge variant={state.best_match.source === 'pinecone' ? 'default' : 'outline'}>
                                        Source: {state.best_match.source}
                                    </Badge>
                                </div>
                            </div>
                        </div>

                        <Accordion type="single" collapsible className="w-full">
                            <AccordionItem value="item-1">
                            <AccordionTrigger>
                                <div className="flex items-center gap-2">
                                <Info className="h-4 w-4" />
                                Show Trace Panel
                                </div>
                            </AccordionTrigger>
                            <AccordionContent className="space-y-4 pt-2">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                    <div className="flex items-start gap-3 rounded-md border p-3">
                                        <Cpu className="h-5 w-5 mt-1 shrink-0 text-accent" />
                                        <div>
                                            <p className="font-semibold">Planner Decision</p>
                                            <p className="text-muted-foreground">{state.planner_decision.replace(/_/g, ' ')}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3 rounded-md border p-3">
                                        <ChevronsRight className="h-5 w-5 mt-1 shrink-0 text-accent" />
                                        <div>
                                            <p className="font-semibold">Fallback Used</p>
                                            <p className="text-muted-foreground">{state.used_fallback_tool ? 'Yes' : 'No'}</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3 rounded-md border p-3 text-sm">
                                    <BrainCircuit className="h-5 w-5 mt-1 shrink-0 text-accent" />
                                    <div>
                                        <p className="font-semibold">Reasoning</p>
                                        <p className="text-muted-foreground">{state.trace.reasoning}</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3 rounded-md border p-3 text-sm">
                                    <BarChart className="h-5 w-5 mt-1 shrink-0 text-accent" />
                                    <div>
                                        <p className="font-semibold">Top Scores</p>
                                        <p className="text-muted-foreground"><span className="font-medium text-foreground/80">Semantic:</span> {`[${state.trace.semantic_top_k_scores.join(', ')}]`}</p>
                                        <p className="text-muted-foreground"><span className="font-medium text-foreground/80">Keyword:</span> {`[${state.trace.keyword_top_k_scores.join(', ')}]`}</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3 rounded-md border p-3 text-sm">
                                    <Activity className="h-5 w-5 mt-1 shrink-0 text-accent" />
                                    <div>
                                        <p className="font-semibold">Latency</p>
                                        <p className="text-muted-foreground">{state.trace.latency_ms} ms</p>
                                    </div>
                                </div>
                            </AccordionContent>
                            </AccordionItem>
                        </Accordion>
                    </div>
                )}
            </div>
            </>
        )}
      </Card>
      <footer className="mt-8 text-center text-sm text-muted-foreground">
        <p>CentrAlign AI Agent — Chrome Extension Simulation</p>
      </footer>
    </main>
  );
}
