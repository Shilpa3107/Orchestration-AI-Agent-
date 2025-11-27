# **App Name**: CentrAlign AI Agent

## Core Features:

- Chrome Extension Integration: Develop a Chrome extension using Manifest V3 with popup UI, background service worker, and AI reasoning logic.
- AI Reasoning Planner: Implement a rule-based AI planner in 'agent.js' to decide between semantic, keyword, or hybrid search based on query characteristics.
- Local Semantic Search Tool: Create a local semantic search tool using a small dataset (5-20 snippets), simple embedding (bag-of-words), and cosine similarity for the top-k results.
- Local Keyword Search Tool: Develop a local keyword search tool that scores documents based on the count of query words found and returns normalized top-k results.
- Agent Response Structuring: Structure the agent's response in a JSON format including the planner's decision, fallback tool usage, best match details (text, score, source), and a trace panel with reasoning, scores, and latency.
- Popup UI Display: Design a simple popup UI within the Chrome extension to display the best matched sentence, score, source, and an optional collapsible trace panel.

## Style Guidelines:

- Primary color: Deep blue (#2E3192) to represent intelligence and focus.
- Background color: Very light blue (#E8EBF8) for a clean and unobtrusive interface.
- Accent color: Purple (#800080) to highlight interactive elements and provide contrast.
- Font: 'Inter', a sans-serif, will be used for both body and headlines to offer a modern, machined look.
- Use simple, geometric icons for extension functions and settings.
- Keep the popup UI clean and minimal, using clear sections for search input, results, and trace information.
- Use subtle animations when displaying search results and trace information for better UX.