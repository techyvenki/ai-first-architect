
import { Mastra } from '@mastra/core/mastra';
import { PinoLogger } from '@mastra/loggers';
import { LibSQLStore } from '@mastra/libsql';
import { Observability, DefaultExporter, CloudExporter, SensitiveDataFilter } from '@mastra/observability';

// Architecture System imports
import { architectureWorkflow } from './workflows/architecture-workflow';
import { completeArchitectureWorkflow } from './workflows/complete-architecture-workflow';
import { architectureAgent, architectureAgentCloud } from './agents/architecture-agent';
import { architectureAgentLocal } from './agents/architecture-agent-local';
import { architectureAgentDemo } from './agents/architecture-agent-demo';
import { architectureAgentSimple, runCompleteArchitectureAnalysis } from './agents/architecture-agent-orchestrator';
import { architectureScorers } from './scorers/architecture-scorer';

// Export the orchestrated analysis function for direct use
export { runCompleteArchitectureAnalysis };

// Weather System imports (kept for reference)
import { weatherWorkflow } from './workflows/weather-workflow';
import { weatherAgent } from './agents/weather-agent';
import { toolCallAppropriatenessScorer, completenessScorer, translationScorer } from './scorers/weather-scorer';

export const mastra = new Mastra({
  workflows: { 
    architectureWorkflow,
    completeArchitectureWorkflow, // New workflow with report generation
    weatherWorkflow,
  },
  agents: { 
    architectureAgent,       // Uses env var to select model (Gemini or Ollama)
    architectureAgentCloud,  // Always uses Google Gemini
    architectureAgentLocal,  // Always uses Ollama (single mega-tool)
    architectureAgentDemo,   // Demo agent with 5 separate tools
    architectureAgentSimple, // Simple agent without tools (for direct responses)
    weatherAgent,
  },
  scorers: { 
    // Architecture scorers
    architectureCompleteness: architectureScorers.completenessScorer,
    diagramQuality: architectureScorers.diagramQualityScorer,
    tradeOffAnalysis: architectureScorers.tradeOffAnalysisScorer,
    domainRelevance: architectureScorers.domainRelevanceScorer,
    // Weather scorers (kept for reference)
    toolCallAppropriatenessScorer, 
    completenessScorer, 
    translationScorer,
  },
  storage: new LibSQLStore({
    id: "mastra-storage",
    // Persist threads and data to a local file (survives server restarts)
    url: "file:./mastra.db",
  }),
  logger: new PinoLogger({
    name: 'Mastra',
    level: 'info',
  }),
  observability: new Observability({
    configs: {
      default: {
        serviceName: 'mastra',
        exporters: [
          new DefaultExporter(), // Persists traces to storage for Mastra Studio
          new CloudExporter(), // Sends traces to Mastra Cloud (if MASTRA_CLOUD_ACCESS_TOKEN is set)
        ],
        spanOutputProcessors: [
          new SensitiveDataFilter(), // Redacts sensitive data like passwords, tokens, keys
        ],
      },
    },
  }),
});
