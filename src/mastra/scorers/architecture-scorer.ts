import { z } from 'zod';
import { createCompletenessScorer } from '@mastra/evals/scorers/prebuilt';
import {
  getAssistantMessageFromRunOutput,
  getUserMessageFromRunInput,
} from '@mastra/evals/scorers/utils';
import { createScorer } from '@mastra/core/evals';
import { createOllama } from 'ollama-ai-provider-v2';

// Create Ollama provider for scorers
const ollama = createOllama({
  baseURL: 'http://localhost:11434/api',
});

// Determine which model to use based on environment
const useLocalLLM = process.env.USE_LOCAL_LLM === 'true';
const scorerModel = useLocalLLM ? ollama('llama3.1:8b') : 'google/gemini-2.5-pro';

// Completeness scorer for architecture responses
export const completenessScorer = createCompletenessScorer();

// Custom scorer: evaluates if Mermaid diagrams are properly formatted
export const diagramQualityScorer = createScorer({
  id: 'diagram-quality-scorer',
  name: 'Diagram Quality',
  description: 'Evaluates the quality and correctness of generated Mermaid.js diagrams',
  type: 'agent',
  judge: {
    model: scorerModel as any,
    instructions:
      'You are an expert evaluator of Mermaid.js diagram quality. ' +
      'Check if the diagram syntax is correct, if it properly represents the architecture, ' +
      'and if it includes appropriate components and connections. ' +
      'Return only the structured JSON matching the provided schema.',
  },
})
  .preprocess(({ run }) => {
    const userText = getUserMessageFromRunInput(run.input) || '';
    const assistantText = getAssistantMessageFromRunOutput(run.output) || '';
    return { userText, assistantText };
  })
  .analyze({
    description: 'Analyze Mermaid diagram quality',
    outputSchema: z.object({
      hasDiagram: z.boolean(),
      syntaxCorrect: z.boolean(),
      hasSubgraphs: z.boolean(),
      hasConnections: z.boolean(),
      componentCount: z.number(),
      confidence: z.number().min(0).max(1).default(1),
      explanation: z.string().default(''),
    }),
    createPrompt: ({ results }) => `
      You are evaluating the quality of Mermaid.js diagrams in an architecture response.
      
      User request:
      """
      ${results.preprocessStepResult.userText}
      """
      
      Assistant response:
      """
      ${results.preprocessStepResult.assistantText}
      """
      
      Tasks:
      1) Check if the response contains Mermaid diagram code (look for \`\`\`mermaid or graph TB/TD/LR patterns)
      2) If found, verify the syntax appears correct (proper node definitions, arrows, subgraphs)
      3) Count the number of distinct components/nodes in the diagram
      4) Check if appropriate connections/arrows exist between components
      5) Verify subgraphs are used to group related components
      
      Return JSON with fields:
      {
        "hasDiagram": boolean,
        "syntaxCorrect": boolean,
        "hasSubgraphs": boolean,
        "hasConnections": boolean,
        "componentCount": number,
        "confidence": number, // 0-1
        "explanation": string
      }
    `,
  })
  .generateScore(({ results }) => {
    const r = (results as any)?.analyzeStepResult || {};
    if (!r.hasDiagram) return 0.2; // Partial credit for no diagram
    
    let score = 0;
    if (r.syntaxCorrect) score += 0.3;
    if (r.hasSubgraphs) score += 0.2;
    if (r.hasConnections) score += 0.2;
    if (r.componentCount >= 5) score += 0.2;
    if (r.componentCount >= 10) score += 0.1;
    
    return Math.min(1, score * (r.confidence ?? 1));
  })
  .generateReason(({ results, score }) => {
    const r = (results as any)?.analyzeStepResult || {};
    return `Diagram Quality: hasDiagram=${r.hasDiagram ?? false}, syntaxCorrect=${r.syntaxCorrect ?? false}, ` +
           `components=${r.componentCount ?? 0}. Score=${score}. ${r.explanation ?? ''}`;
  });

// Custom scorer: evaluates trade-off analysis quality
export const tradeOffAnalysisScorer = createScorer({
  id: 'trade-off-analysis-scorer',
  name: 'Trade-off Analysis Quality',
  description: 'Evaluates the quality and depth of architectural trade-off analysis',
  type: 'agent',
  judge: {
    model: scorerModel as any,
    instructions:
      'You are an expert evaluator of software architecture trade-off analysis. ' +
      'Check if the response provides meaningful comparisons between architectures, ' +
      'covers key dimensions like cost, scalability, and complexity, and provides actionable recommendations. ' +
      'Return only the structured JSON matching the provided schema.',
  },
})
  .preprocess(({ run }) => {
    const userText = getUserMessageFromRunInput(run.input) || '';
    const assistantText = getAssistantMessageFromRunOutput(run.output) || '';
    return { userText, assistantText };
  })
  .analyze({
    description: 'Analyze trade-off analysis quality',
    outputSchema: z.object({
      hasTwoArchitectures: z.boolean(),
      hasProsAndCons: z.boolean(),
      hasCostAnalysis: z.boolean(),
      hasScalabilityAnalysis: z.boolean(),
      hasRecommendation: z.boolean(),
      hasJustification: z.boolean(),
      dimensionsCovered: z.number(),
      confidence: z.number().min(0).max(1).default(1),
      explanation: z.string().default(''),
    }),
    createPrompt: ({ results }) => `
      You are evaluating the quality of architectural trade-off analysis.
      
      User request:
      """
      ${results.preprocessStepResult.userText}
      """
      
      Assistant response:
      """
      ${results.preprocessStepResult.assistantText}
      """
      
      Tasks:
      1) Check if the response presents at least two distinct architectural approaches
      2) Verify pros and cons are listed for each architecture
      3) Check for cost analysis or estimation
      4) Look for scalability considerations
      5) Verify a clear recommendation is provided
      6) Check if the recommendation is justified with reasoning
      7) Count how many comparison dimensions are covered (cost, scalability, complexity, team size, time-to-market, etc.)
      
      Return JSON with fields:
      {
        "hasTwoArchitectures": boolean,
        "hasProsAndCons": boolean,
        "hasCostAnalysis": boolean,
        "hasScalabilityAnalysis": boolean,
        "hasRecommendation": boolean,
        "hasJustification": boolean,
        "dimensionsCovered": number,
        "confidence": number, // 0-1
        "explanation": string
      }
    `,
  })
  .generateScore(({ results }) => {
    const r = (results as any)?.analyzeStepResult || {};
    
    let score = 0;
    if (r.hasTwoArchitectures) score += 0.2;
    if (r.hasProsAndCons) score += 0.15;
    if (r.hasCostAnalysis) score += 0.15;
    if (r.hasScalabilityAnalysis) score += 0.15;
    if (r.hasRecommendation) score += 0.15;
    if (r.hasJustification) score += 0.1;
    
    // Bonus for covering multiple dimensions
    const dimensionBonus = Math.min(0.1, (r.dimensionsCovered || 0) * 0.02);
    score += dimensionBonus;
    
    return Math.min(1, score * (r.confidence ?? 1));
  })
  .generateReason(({ results, score }) => {
    const r = (results as any)?.analyzeStepResult || {};
    return `Trade-off Analysis: twoArchitectures=${r.hasTwoArchitectures ?? false}, ` +
           `prosAndCons=${r.hasProsAndCons ?? false}, recommendation=${r.hasRecommendation ?? false}, ` +
           `dimensions=${r.dimensionsCovered ?? 0}. Score=${score}. ${r.explanation ?? ''}`;
  });

// Custom scorer: evaluates if the response addresses the specific domain requirements
export const domainRelevanceScorer = createScorer({
  id: 'domain-relevance-scorer',
  name: 'Domain Relevance',
  description: 'Evaluates if the architectural advice is relevant to the specific domain mentioned',
  type: 'agent',
  judge: {
    model: scorerModel as any,
    instructions:
      'You are an expert evaluator of domain-specific architectural recommendations. ' +
      'Check if the response addresses domain-specific concerns, patterns, and technologies. ' +
      'Return only the structured JSON matching the provided schema.',
  },
})
  .preprocess(({ run }) => {
    const userText = getUserMessageFromRunInput(run.input) || '';
    const assistantText = getAssistantMessageFromRunOutput(run.output) || '';
    return { userText, assistantText };
  })
  .analyze({
    description: 'Analyze domain relevance',
    outputSchema: z.object({
      domainIdentified: z.string(),
      domainSpecificPatterns: z.boolean(),
      domainSpecificTechnologies: z.boolean(),
      complianceMentioned: z.boolean(),
      scaleAddressed: z.boolean(),
      confidence: z.number().min(0).max(1).default(1),
      explanation: z.string().default(''),
    }),
    createPrompt: ({ results }) => `
      You are evaluating if architectural recommendations are relevant to the user's domain.
      
      User request:
      """
      ${results.preprocessStepResult.userText}
      """
      
      Assistant response:
      """
      ${results.preprocessStepResult.assistantText}
      """
      
      Tasks:
      1) Identify the domain from the user request (e.g., ride-sharing, e-commerce, fintech)
      2) Check if domain-specific patterns are mentioned (e.g., geospatial for ride-sharing, CQRS for e-commerce)
      3) Verify domain-relevant technologies are suggested (e.g., payment gateways for fintech)
      4) Check if relevant compliance/regulations are mentioned (e.g., PCI-DSS, HIPAA)
      5) Verify the scale requirements from the user request are addressed
      
      Return JSON with fields:
      {
        "domainIdentified": string,
        "domainSpecificPatterns": boolean,
        "domainSpecificTechnologies": boolean,
        "complianceMentioned": boolean,
        "scaleAddressed": boolean,
        "confidence": number, // 0-1
        "explanation": string
      }
    `,
  })
  .generateScore(({ results }) => {
    const r = (results as any)?.analyzeStepResult || {};
    
    let score = 0;
    if (r.domainIdentified && r.domainIdentified !== 'unknown') score += 0.2;
    if (r.domainSpecificPatterns) score += 0.25;
    if (r.domainSpecificTechnologies) score += 0.2;
    if (r.complianceMentioned) score += 0.15;
    if (r.scaleAddressed) score += 0.2;
    
    return Math.min(1, score * (r.confidence ?? 1));
  })
  .generateReason(({ results, score }) => {
    const r = (results as any)?.analyzeStepResult || {};
    return `Domain Relevance: domain=${r.domainIdentified ?? 'unknown'}, ` +
           `specificPatterns=${r.domainSpecificPatterns ?? false}, ` +
           `scaleAddressed=${r.scaleAddressed ?? false}. Score=${score}. ${r.explanation ?? ''}`;
  });

export const architectureScorers = {
  completenessScorer,
  diagramQualityScorer,
  tradeOffAnalysisScorer,
  domainRelevanceScorer,
};
