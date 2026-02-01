import { Agent } from '@mastra/core/agent';
import { Memory } from '@mastra/memory';
import { createOllama } from 'ollama-ai-provider-v2';
import { completeArchitectureTool } from '../tools/complete-architecture-tool';

// Create Ollama provider
const ollama = createOllama({
  baseURL: 'http://localhost:11434/api',
});

// Get model from environment or use default
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'qwen2.5:14b';

console.log(`🤖 [Local Agent] Using Ollama model: ${OLLAMA_MODEL}`);

/**
 * Local Architecture Agent - Uses Ollama for offline/fallback operation
 * 
 * Uses a SINGLE mega-tool (completeArchitectureTool) that internally
 * runs all 4 analysis steps. This works around Ollama's limitation
 * of only calling ONE tool per request.
 */
export const architectureAgentLocal = new Agent({
  id: 'architecture-agent-local',
  name: 'AI Architecture Advisor (Local - Ollama)',
  instructions: `You are an expert software architect. ALWAYS respond in ENGLISH only.

When a user describes their application requirements, call the completeArchitectureTool with:
- requirement: the user's description
- expectedUsers: extract from the description or default to 100000

The tool will automatically:
1. Analyze the requirements
2. Generate a serverless architecture diagram
3. Generate a microservices architecture diagram
4. Compare both and recommend the best option

After getting the tool result, present the summary to the user in a clear, readable format.
Include the Mermaid diagrams so they can be rendered.

Example: If user says "ride-sharing app for 100k users", call:
completeArchitectureTool({ requirement: "ride-sharing app for 100k users", expectedUsers: 100000 })`,
  model: ollama(OLLAMA_MODEL),
  toolChoice: 'auto',
  maxSteps: 3,
  tools: { 
    completeArchitectureTool,
  },
  memory: new Memory(),
});
