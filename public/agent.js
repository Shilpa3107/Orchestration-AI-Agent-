// NOTE: This file is adapted from the Next.js project's src/lib/agent.ts
// It does not support 'use server' or ES module imports, so GenAI flows are removed.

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
const getUniqueWords = (text) => [...new Set(text.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean))];
const ALL_WORDS = getUniqueWords(DOCUMENTS.join(' '));

const createVector = (text) => {
  const words = getUniqueWords(text);
  const wordMap = new Map(words.map(word => [word, 1]));
  return ALL_WORDS.map(word => wordMap.get(word) || 0);
};

const dotProduct = (vecA, vecB) => {
  let product = 0;
  for (let i = 0; i < vecA.length; i++) {
    product += vecA[i] * vecB[i];
  }
  return product;
};

const magnitude = (vec) => Math.sqrt(vec.reduce((sum, val) => sum + val * val, 0));

const cosineSimilarity = (vecA, vecB) => {
  const magA = magnitude(vecA);
  const magB = magnitude(vecB);
  if (magA === 0 || magB === 0) return 0;
  return dotProduct(vecA, vecB) / (magA * magB);
};

// 2. Local Semantic Search Tool
const semanticSearch = (query, topK = 3) => {
  const queryVector = createVector(query);
  const scores = DOCUMENTS.map(doc => ({
    text: doc,
    score: cosineSimilarity(createVector(doc), queryVector),
    source: 'local'
  }));
  return scores.sort((a, b) => b.score - a.score).slice(0, topK);
};

// 3. Local Keyword Search Tool
const keywordSearch = (query, topK = 3) => {
  const queryWords = getUniqueWords(query);
  if (queryWords.length === 0) return [];
  
  const scores = DOCUMENTS.map(doc => {
    const docWords = getUniqueWords(doc);
    const score = queryWords.reduce((acc, word) => acc + (docWords.includes(word) ? 1 : 0), 0);
    return { text: doc, score, source: 'local' };
  });

  const maxScore = Math.max(...scores.map(s => s.score), 1); // Avoid division by zero
  const normalizedScores = scores.map(s => ({ ...s, score: s.score / maxScore }));
  
  return normalizedScores.sort((a, b) => b.score - a.score).slice(0, topK);
};

// 4. AI Planner Logic
const runPlanner = (query, semanticScores, keywordScores) => {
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

// Dummy AI functions to replace Genkit flows
const semanticSearchEnhancement = async ({ textSnippet }) => {
    // In a real scenario, this would be an LLM call.
    // For this browser-based version, we just return a simplified summary.
    if (textSnippet.includes('No relevant match')) {
        return { summary: textSnippet };
    }
    return { summary: `Summary: ${textSnippet.substring(0, 100)}...` };
};

const explainPlannerDecision = async ({ plannerDecision, query }) => {
    return { explanation: `The planner chose '${plannerDecision}' for the query "${query}" based on internal scoring logic.` };
};


// 5. Main Agent Orchestration
const processQuery = async (query, mode) => {
    const startTime = Date.now();

    const semanticResults = semanticSearch(query);
    const keywordResults = keywordSearch(query);

    const semanticTopKScores = semanticResults.map(r => r.score);
    const keywordTopKScores = keywordResults.map(r => r.score);

    const plannerDecisionMode = mode === 'auto' ? runPlanner(query, semanticTopKScores, keywordTopKScores) : `${mode}_search`;
    const planner_decision = plannerDecisionMode === 'keyword_search' ? 'keyword_search' : (plannerDecisionMode === 'semantic_search' ? 'semantic_search' : 'hybrid');

    let combinedResults = [];
    if (planner_decision === "semantic_search") {
      combinedResults = semanticResults;
    } else if (planner_decision === "keyword_search") {
      combinedResults = keywordResults;
    } else { // hybrid
      const allResults = [...semanticResults.map(r => ({...r, score: r.score * 1.1})), ...keywordResults]; // Weight semantic slightly higher in hybrid
      const uniqueResults = Array.from(new Map(allResults.map(r => [r.text, r])).values());
      combinedResults = uniqueResults.sort((a, b) => b.score - a.score);
    }

    let best_match = combinedResults[0] || { text: 'No relevant match found in local data.', score: 0, source: 'local' };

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

    // Since we cannot use Genkit in a service worker directly, we'll use placeholder reasoning.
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
