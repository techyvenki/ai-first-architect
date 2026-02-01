import { Agent } from '@mastra/core/agent';
import { Memory } from '@mastra/memory';
import { createOllama } from 'ollama-ai-provider-v2';
import {
  analyzeRequirementsTool,
  generateServerlessDiagramTool,
  generateMicroservicesDiagramTool,
  compareArchitecturesTool,
  generateSummaryTool,
} from '../tools/demo-tools';

// Create Ollama provider
const ollama = createOllama({
  baseURL: 'http://localhost:11434/api',
});

// Get model from environment or use default
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'qwen2.5:14b';

console.log(`🎭 [Demo Agent] Using Ollama model: ${OLLAMA_MODEL}`);

/**
 * Demo Architecture Agent
 * 
 * This agent has 5 SEPARATE tools to demonstrate tool calling:
 * 1. analyzeRequirementsTool - Parse and analyze requirements
 * 2. generateServerlessDiagramTool - Create serverless architecture diagram
 * 3. generateMicroservicesDiagramTool - Create microservices architecture diagram
 * 4. compareArchitecturesTool - Compare both architectures
 * 5. generateSummaryTool - Generate final executive summary
 * 
 * NOTE: Due to Ollama's limitation, it will call ONE tool per turn.
 * The user needs to ask follow-up questions to trigger each tool.
 */
export const architectureAgentDemo = new Agent({
  id: 'architecture-agent-demo',
  name: 'AI Architecture Advisor (Demo Mode)',
  instructions: `You are an expert software architect. ALWAYS respond in ENGLISH only.

You have 5 tools to analyze architecture requirements. Call them in this ORDER:

**STEP 1: analyzeRequirementsTool**
- Input: requirement (user's description), expectedUsers (number)
- Output: domain, userScale, coreFeatures, recommendedPatterns
- ALWAYS call this FIRST

**STEP 2A: generateServerlessDiagramTool** 
- Input: domain (from step 1)
- Output: Mermaid diagram code for serverless architecture

**STEP 2B: generateMicroservicesDiagramTool**
- Input: domain (from step 1)  
- Output: Mermaid diagram code for microservices architecture

**STEP 3: compareArchitecturesTool**
- Input: domain, userScale (from step 1)
- Output: Cost comparison, pros/cons, recommendation

**STEP 4: generateSummaryTool**
- Input: All data from previous steps
- Output: Final executive summary

For each step, call the tool and then present the results clearly.
When user asks about architecture, START with analyzeRequirementsTool.`,
  model: ollama(OLLAMA_MODEL),
  toolChoice: 'auto',
  maxSteps: 10,
  tools: { 
    analyzeRequirementsTool,
    generateServerlessDiagramTool,
    generateMicroservicesDiagramTool,
    compareArchitecturesTool,
    generateSummaryTool,
  },
  memory: new Memory(),
});
