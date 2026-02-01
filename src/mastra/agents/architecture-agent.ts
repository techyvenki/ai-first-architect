import { Agent } from '@mastra/core/agent';
import { Memory } from '@mastra/memory';
import { createOllama } from 'ollama-ai-provider-v2';
import { architectureAnalysisTool } from '../tools/architecture-analysis-tool';
import { mermaidDiagramTool } from '../tools/mermaid-diagram-tool';
import { architectureComparisonTool } from '../tools/architecture-comparison-tool';
import { architectureScorers } from '../scorers/architecture-scorer';

// Shared configuration
const sharedTools = { 
  architectureAnalysisTool,
  mermaidDiagramTool,
  architectureComparisonTool,
};

const architectureInstructions = `
You are an expert software architect. You MUST complete the FULL workflow using ALL tools.

LANGUAGE: You MUST respond ONLY in English. Never use any other language like Thai, Chinese, etc.

CRITICAL: Execute ALL steps in sequence. Do NOT stop after one tool call.

MANDATORY WORKFLOW:

STEP 1 - Call architectureAnalysisTool:
Analyze the requirement to extract domain, features, scale, and constraints.

STEP 2 - Call mermaidDiagramTool (TWICE):
Generate diagrams for BOTH architecture types:
a) architectureType: "serverless-event-driven"
b) architectureType: "microservices-kubernetes"

STEP 3 - Call architectureComparisonTool:
Compare the two architectures based on the analysis.

STEP 4 - Provide Final Summary (in English only):
After ALL tool calls complete, format the response as:

## Below is the architectural plan for your requirement:

### 1. Requirement Analysis
- **Domain**: [from tool result]
- **Scale**: [user scale from analysis]
- **Key Features**: [core features list]
- **Recommended Patterns**: [patterns from analysis]

### 2. Architecture Option A: Serverless Event-Driven
[Include mermaid diagram]
- **Pros**: [list]
- **Cons**: [list]
- **Cost**: [estimate]

### 3. Architecture Option B: Microservices on Kubernetes
[Include mermaid diagram]
- **Pros**: [list]
- **Cons**: [list]
- **Cost**: [estimate]

### 4. Comparison Matrix
[From comparison tool results]

### 5. Recommendation
[Final recommendation with reasoning]

IMPORTANT:
- Call ALL tools before providing the summary
- Do NOT stop after architectureAnalysisTool
- Continue with mermaidDiagramTool and architectureComparisonTool
`;

// Check environment variable to determine which model to use
// Set USE_LOCAL_LLM=true to use Ollama instead of Google Gemini
const useLocalLLM = process.env.USE_LOCAL_LLM === 'true';

// Create Ollama provider for local LLM
const ollama = createOllama({
  baseURL: 'http://localhost:11434/api',
});

// Get Ollama model from environment or use default (qwen2.5:14b recommended for tool calling)
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'qwen2.5:14b';

// Model configuration - use Ollama model object for local, string for cloud
const getModelConfig = () => {
  if (useLocalLLM) {
    console.log(`🤖 [Architecture Agent] Using model: Ollama ${OLLAMA_MODEL} (local)`);
    return ollama(OLLAMA_MODEL);
  }
  console.log('🤖 [Architecture Agent] Using model: Google Gemini 2.5 Pro (cloud)');
  return 'google/gemini-2.5-pro';
};

/**
 * Architecture Agent - AI-First Architecture Advisor
 * 
 * Uses Google Gemini 2.5 Pro by default.
 * Set USE_LOCAL_LLM=true in .env to use local Ollama instead.
 */
export const architectureAgent = new Agent({
  id: 'architecture-agent',
  name: 'AI-First Architecture Advisor',
  instructions: architectureInstructions,
  model: getModelConfig(),
  tools: sharedTools,
  toolChoice: 'auto',
  maxSteps: 10, // Allow multiple tool calls in sequence
  scorers: {
    architectureCompleteness: {
      scorer: architectureScorers.completenessScorer,
      sampling: { type: 'ratio', rate: 1 },
    },
    diagramQuality: {
      scorer: architectureScorers.diagramQualityScorer,
      sampling: { type: 'ratio', rate: 1 },
    },
    tradeOffAnalysis: {
      scorer: architectureScorers.tradeOffAnalysisScorer,
      sampling: { type: 'ratio', rate: 1 },
    },
  },
  memory: new Memory(),
});

/**
 * Cloud Agent - Always uses Google Gemini (for direct access when needed)
 */
export const architectureAgentCloud = new Agent({
  id: 'architecture-agent-cloud',
  name: 'AI Architecture Advisor (Cloud)',
  instructions: architectureInstructions,
  model: 'google/gemini-2.5-pro',
  tools: sharedTools,
  toolChoice: 'auto',
  maxSteps: 10,
  memory: new Memory(),
});
