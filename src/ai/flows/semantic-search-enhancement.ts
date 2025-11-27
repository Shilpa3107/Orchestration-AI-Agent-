'use server';

/**
 * @fileOverview Enhances semantic search by providing a summary of the best matched sentence using a GenAI model.
 *
 * - semanticSearchEnhancement - A function that takes a text snippet and returns a summarized version of it.
 * - SemanticSearchEnhancementInput - The input type for the semanticSearchEnhancement function.
 * - SemanticSearchEnhancementOutput - The return type for the semanticSearchEnhancement function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SemanticSearchEnhancementInputSchema = z.object({
  textSnippet: z
    .string()
    .describe('The text snippet to be summarized.'),
});
export type SemanticSearchEnhancementInput = z.infer<typeof SemanticSearchEnhancementInputSchema>;

const SemanticSearchEnhancementOutputSchema = z.object({
  summary: z.string().describe('A summarized version of the input text snippet.'),
});
export type SemanticSearchEnhancementOutput = z.infer<typeof SemanticSearchEnhancementOutputSchema>;

export async function semanticSearchEnhancement(input: SemanticSearchEnhancementInput): Promise<SemanticSearchEnhancementOutput> {
  return semanticSearchEnhancementFlow(input);
}

const prompt = ai.definePrompt({
  name: 'semanticSearchEnhancementPrompt',
  input: {schema: SemanticSearchEnhancementInputSchema},
  output: {schema: SemanticSearchEnhancementOutputSchema},
  prompt: `Summarize the following text snippet in one sentence:\n\n{{{textSnippet}}}`,
});

const semanticSearchEnhancementFlow = ai.defineFlow(
  {
    name: 'semanticSearchEnhancementFlow',
    inputSchema: SemanticSearchEnhancementInputSchema,
    outputSchema: SemanticSearchEnhancementOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
