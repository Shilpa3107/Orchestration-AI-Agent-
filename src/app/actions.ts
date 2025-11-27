'use server';

import { processQuery } from '@/lib/agent';
import type { AgentResponse } from '@/lib/types';

export type FormState = AgentResponse | null;

export async function searchAgentAction(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const query = formData.get('query') as string;
  const mode = formData.get('mode') as "auto" | "semantic" | "keyword";

  if (!query || query.trim().length === 0) {
    return { error: 'Please enter a query.' };
  }

  try {
    const response = await processQuery(query, mode);
    return response;
  } catch (e) {
    console.error(e);
    return { error: 'An unexpected error occurred while processing your request.' };
  }
}
