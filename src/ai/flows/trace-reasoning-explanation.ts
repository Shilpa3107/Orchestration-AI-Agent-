'use server';
/**
 * @fileOverview An AI agent that provides a GenAI-powered explanation of the planner's search strategy decision.
 *
 * - explainPlannerDecision - A function that generates an explanation for the planner's decision.
 * - ExplainPlannerDecisionInput - The input type for the explainPlannerDecision function.
 * - ExplainPlannerDecisionOutput - The return type for the explainPlannerDecision function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExplainPlannerDecisionInputSchema = z.object({
  plannerDecision: z
    .string()
    .describe("The planner's decision (semantic_search, keyword_search, or hybrid)."),
  query: z.string().describe('The user query.'),
  semanticTopKScores: z.array(z.number()).describe('The top K semantic search scores.'),
  keywordTopKScores: z.array(z.number()).describe('The top K keyword search scores.'),
});
export type ExplainPlannerDecisionInput = z.infer<
  typeof ExplainPlannerDecisionInputSchema
>;

const ExplainPlannerDecisionOutputSchema = z.object({
  explanation: z
    .string()
    .describe(
      'A GenAI-powered explanation of why the planner chose the particular search strategy.'
    ),
});
export type ExplainPlannerDecisionOutput = z.infer<
  typeof ExplainPlannerDecisionOutputSchema
>;

export async function explainPlannerDecision(
  input: ExplainPlannerDecisionInput
): Promise<ExplainPlannerDecisionOutput> {
  return explainPlannerDecisionFlow(input);
}

const explainPlannerDecisionPrompt = ai.definePrompt({
  name: 'explainPlannerDecisionPrompt',
  input: {schema: ExplainPlannerDecisionInputSchema},
  output: {schema: ExplainPlannerDecisionOutputSchema},
  prompt: `You are an AI expert explaining the decision-making process of a search planner.

The planner has decided to use the following search strategy: {{{plannerDecision}}}

The user query was: {{{query}}}

The top K semantic search scores were: {{{semanticTopKScores}}}

The top K keyword search scores were: {{{keywordTopKScores}}}

Explain in one or two sentences why the planner chose this search strategy, considering the query and the scores.  Focus on the relevant aspects of the scores and the query, without mentioning the length of the reasoning.
`,
});

const explainPlannerDecisionFlow = ai.defineFlow(
  {
    name: 'explainPlannerDecisionFlow',
    inputSchema: ExplainPlannerDecisionInputSchema,
    outputSchema: ExplainPlannerDecisionOutputSchema,
  },
  async input => {
    const {output} = await explainPlannerDecisionPrompt(input);
    return output!;
  }
);
