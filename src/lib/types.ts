export type AgentResponse = {
  planner_decision: "semantic_search" | "keyword_search" | "hybrid";
  used_fallback_tool: boolean;
  best_match: {
    text: string;
    score: number;
    source: "local" | "pinecone";
  };
  trace: {
    reasoning: string;
    semantic_top_k_scores: number[];
    keyword_top_k_scores: number[];
    latency_ms: number;
  };
  error?: never;
} | { 
  error: string;
  planner_decision?: never;
  used_fallback_tool?: never;
  best_match?: never;
  trace?: never;
};
