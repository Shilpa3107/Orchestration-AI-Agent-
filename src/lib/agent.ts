'use server';

import { semanticSearchEnhancement } from '@/ai/flows/semantic-search-enhancement';
import { explainPlannerDecision } from '@/ai/flows/trace-reasoning-explanation';
import type { AgentResponse } from '@/lib/types';

// 1. Local Dataset
const DOCUMENTS = [
  "The quick brown fox jumps over the lazy dog.",
  "Never underestimate the power of a good book.",
  "Technology has revolutionized the way we live and work.",
  "The Earth revolves around the Sun.",
  "A healthy diet and regular exercise are key to a long life.",
  "Climate change is a significant and lasting change in the statistical distribution of weather patterns.",
  "The capital of France is Paris, a major European city and a global center for art, fashion, and culture.",
  "The internet is a global network of interconnected computers.",
  "To be or not to be, that is the question.",
  "The development of artificial intelligence is a major focus for tech companies.",
  "Semantic search understands the user's intent and contextual meaning.",
  "Keyword search matches exact words or phrases.",
  "Hybrid search combines the strengths of both semantic and keyword techniques.",
  "A planner in an AI agent decides which tool to use.",
  "Cosine similarity measures the cosine of the angle between two non-zero vectors."
];

// Helper functions for semantic search
const getUniqueWords = (text: string): string[] => [...new Set(text.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean))];
const ALL_WORDS = getUniqueWords(DOCUMENTS.join(' '));

const createVector = (text: string): number[] => {
  const words = getUniqueWords(text);
  const wordMap = new Map(words.map(word => [word, 1]));
  return ALL_WORDS.map(word => wordMap.get(word) || 0);
};

const dotProduct = (vecA: number[], vecB: number[]): number => {
  let product = 0;
  for (let i = 0; i < vecA.length; i++) {
    product += vecA[i] * vecB[i];
  }
  return product;
};

const magnitude = (vec: number[]): number => Math.sqrt(vec.reduce((sum, val) => sum + val * val, 0));

const cosineSimilarity = (vecA: number[], vecB: number[]): number => {
  const magA = magnitude(vecA);
  const magB = magnitude(vecB);
  if (magA === 0 || magB === 0) return 0;
  return dotProduct(vecA, vecB) / (magA * magB);
};

// 2. Local Semantic Search Tool
const semanticSearch = (query: string, topK = 3) => {
  const queryVector = createVector(query);
  const scores = DOCUMENTS.map(doc => ({
    text: doc,
    score: cosineSimilarity(createVector(doc), queryVector),
    source: 'local' as const
  }));
  return scores.sort((a, b) => b.score - a.score).slice(0, topK);
};

// 3. Local Keyword Search Tool
const keywordSearch = (query: string, topK = 3) => {
  const queryWords = getUniqueWords(query);
  if (queryWords.length === 0) return [];
  
  const scores = DOCUMENTS.map(doc => {
    const docWords = getUniqueWords(doc);
    const score = queryWords.reduce((acc, word) => acc + (docWords.includes(word) ? 1 : 0), 0);
    return { text: doc, score, source: 'local' as const };
  });

  const maxScore = Math.max(...scores.map(s => s.score), 1); // Avoid division by zero
  const normalizedScores = scores.map(s => ({ ...s, score: s.score / maxScore }));
  
  return normalizedScores.sort((a, b) => b.score - a.score).slice(0, topK);
};

// 4. AI Planner Logic
const runPlanner = (query: string, semanticScores: number[], keywordScores: number[]): "semantic_search" | "keyword_search" | "hybrid" => {
  const isLongQuery = query.split(/\s+/).filter(Boolean).length > 5;
  const maxSemanticScore = Math.max(0, ...semanticScores);
  const maxKeywordScore = Math.max(0, ...keywordScores);

  if (isLongQuery && maxSemanticScore > maxKeywordScore * 1.2) {
    return "semantic_search";
  }
  if (!isLongQuery && maxKeywordScore > maxSemanticScore * 1.2) {
    return "keyword_search";
  }
  if (maxSemanticScore === 0 && maxKeywordScore === 0) {
    return "hybrid"; // Default if no results
  }
  if (maxSemanticScore > maxKeywordScore) {
    return "semantic_search";
  }
  if (maxKeywordScore > maxSemanticScore) {
    return "keyword_search";
  }
  return "hybrid";
};

// 5. Main Agent Orchestration
export const processQuery = async (query: string, mode: "auto" | "semantic" | "keyword"): Promise<AgentResponse> => {
    const startTime = Date.now();

    const semanticResults = semanticSearch(query);
    const keywordResults = keywordSearch(query);

    const semanticTopKScores = semanticResults.map(r => r.score);
    const keywordTopKScores = keywordResults.map(r => r.score);

    const plannerDecisionMode = mode === 'auto' ? runPlanner(query, semanticTopKScores, keywordTopKScores) : `${mode}_search` as const;
    const planner_decision = plannerDecisionMode === 'keyword_search' ? 'keyword_search' : (plannerDecisionMode === 'semantic_search' ? 'semantic_search' : 'hybrid');

    let combinedResults: { text: string; score: number; source: "local" | "pinecone"; }[] = [];
    if (planner_decision === "semantic_search") {
      combinedResults = semanticResults;
    } else if (planner_decision === "keyword_search") {
      combinedResults = keywordResults;
    } else { // hybrid
      const allResults = [...semanticResults.map(r => ({...r, score: r.score * 1.1})), ...keywordResults]; // Weight semantic slightly higher in hybrid
      const uniqueResults = Array.from(new Map(allResults.map(r => [r.text, r])).values());
      combinedResults = uniqueResults.sort((a, b) => b.score - a.score);
    }

    let best_match = combinedResults[0] || { text: 'No relevant match found in local data.', score: 0, source: 'local' as const };

    // Fallback logic
    let used_fallback_tool = false;
    if (best_match.score < 0.75 && best_match.score > 0) {
      used_fallback_tool = true;
      best_match = {
        text: `(Fallback) Pinecone may have a better answer for "${query}". This is a simulated response.`,
        score: 0.88, // mock score
        source: 'pinecone'
      };
    }

    // AI-powered summarization and reasoning
    const [summaryResult, reasoningResult] = await Promise.all([
      semanticSearchEnhancement({ textSnippet: best_match.score > 0 ? best_match.text : `The query was '${query}'. No relevant local documents were found.` }),
      explainPlannerDecision({
        plannerDecision: planner_decision,
        query: query,
        semanticTopKScores: semanticTopKScores,
        keywordTopKScores: keywordTopKScores
      })
    ]);

    const latency_ms = Date.now() - startTime;

    return {
      planner_decision,
      used_fallback_tool,
      best_match: {
        ...best_match,
        text: summaryResult.summary,
        score: best_match.score
      },
      trace: {
        reasoning: reasoningResult.explanation,
        semantic_top_k_scores: semanticTopKScores.map(s => parseFloat(s.toFixed(4))),
        keyword_top_k_scores: keywordTopKScores.map(s => parseFloat(s.toFixed(4))),
        latency_ms,
      },
    };
};
