echo "# Orchestration-AI-Agent-" >> README.md
git init
git add README.md
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/Shilpa3107/Orchestration-AI-Agent-.git
git push -u origin main# CentrAlign AI Agent: Chrome Extension & Web Simulation

This repository contains the source code for the **CentrAlign AI Agent**. The project is structured as a monorepo that includes two main components:

1.  A **Next.js web application** that simulates the full functionality of the AI agent for rapid development, testing, and evaluation.
2.  A **Manifest V3 Chrome Extension** (`/public` directory) that can be loaded directly into Google Chrome.

The core AI logic is shared between both the web app and the extension, demonstrating a full-stack approach to building and evaluating AI-powered agents.

## Features

- **AI Agent Orchestration**: A rule-based planner in `src/lib/agent.ts` decides whether to use semantic, keyword, or hybrid search.
- **Local Search Tools**:
    - **Semantic Search**: Uses a bag-of-words vector model with cosine similarity.
    - **Keyword Search**: Performs a normalized keyword match.
- **Simulated Fallback**: Includes a stub for a Pinecone fallback when local search confidence is low.
- **GenAI-Powered Insights**: Leverages Genkit to provide AI-generated summaries of search results and explanations of the planner's reasoning.
- **Detailed Tracing**: The UI includes a collapsible trace panel to inspect the agent's decision-making process, including scores and latency.

## Getting Started

### 1. Running the Next.js Web Simulation

The web application provides a rich interface to interact with the AI agent.

**Prerequisites:**
- Node.js (v18 or later)
- npm or yarn

**Installation and Setup:**
```bash
npm install
```

**Running the Development Server:**
```bash
npm run dev
```
Open [http://localhost:9002](http://localhost:9002) in your browser to see the application. You can enter queries and see the agent's response and trace in real-time.

### 2. Loading the Chrome Extension

The `/public` directory contains all the necessary files to run the project as a Chrome Extension.

**Instructions:**
1.  Open Google Chrome and navigate to `chrome://extensions`.
2.  Enable **"Developer mode"** using the toggle switch in the top-right corner.
3.  Click the **"Load unpacked"** button.
4.  Select the `public` folder from this project's directory.

The **CentrAlign AI Agent** extension will now be installed. You can click its icon in the Chrome toolbar to open the popup and interact with the agent.
# Orchestration-AI-Agent-
# Orchestration-AI-Agent-
