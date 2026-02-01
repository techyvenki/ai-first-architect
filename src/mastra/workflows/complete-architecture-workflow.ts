import { createStep, createWorkflow } from '@mastra/core/workflows';
import { z } from 'zod';
import { 
  extractToolResults, 
  generateReport, 
  generateQuickSummary,
  ArchitectureReport 
} from '../utils/report-generator';

/**
 * Complete Architecture Analysis Workflow
 * 
 * This workflow orchestrates the full architecture analysis:
 * 1. Analyze requirements
 * 2. Generate serverless diagram
 * 3. Generate microservices diagram
 * 4. Compare architectures
 * 5. Generate downloadable report
 */

const inputSchema = z.object({
  requirement: z.string().describe('The application requirement to analyze'),
  expectedUsers: z.number().optional().default(10000),
});

const outputSchema = z.object({
  success: z.boolean(),
  summary: z.string(),
  report: z.any(),
  downloadLinks: z.object({
    markdown: z.string(),
    html: z.string(),
  }),
});

// Step 1: Analyze Requirements
const analyzeStep = createStep({
  id: 'analyze-requirement',
  description: 'Analyze the requirement using architectureAnalysisTool',
  inputSchema,
  outputSchema: z.object({
    requirement: z.string(),
    expectedUsers: z.number(),
    analysis: z.any(),
  }),
  execute: async ({ inputData, mastra }) => {
    const agent = mastra?.getAgent('architectureAgentLocal') || mastra?.getAgent('architectureAgent');
    if (!agent) throw new Error('No architecture agent found');

    const response = await agent.generate(
      `Analyze this requirement using architectureAnalysisTool: "${inputData?.requirement}". Expected users: ${inputData?.expectedUsers || 10000}. Domain: infer from requirement.`
    );

    const toolResults = extractToolResults(response);
    const analysisResult = toolResults.find(t => t.toolName === 'architectureAnalysisTool');

    return {
      requirement: inputData?.requirement || '',
      expectedUsers: inputData?.expectedUsers || 10000,
      analysis: analysisResult?.result || {},
    };
  },
});

// Step 2: Generate Serverless Diagram
const serverlessDiagramStep = createStep({
  id: 'generate-serverless-diagram',
  description: 'Generate serverless architecture diagram',
  inputSchema: z.object({
    requirement: z.string(),
    expectedUsers: z.number(),
    analysis: z.any(),
  }),
  outputSchema: z.object({
    requirement: z.string(),
    expectedUsers: z.number(),
    analysis: z.any(),
    serverlessDiagram: z.any(),
  }),
  execute: async ({ inputData, mastra }) => {
    const agent = mastra?.getAgent('architectureAgentLocal') || mastra?.getAgent('architectureAgent');
    if (!agent) throw new Error('No architecture agent found');

    const domain = inputData?.analysis?.parsedRequirement?.domain || 'general';
    
    const response = await agent.generate(
      `Call mermaidDiagramTool with: architectureType="serverless-event-driven", domain="${domain}", showDataFlow=true, showInfrastructure=true`
    );

    const toolResults = extractToolResults(response);
    const diagramResult = toolResults.find(t => t.toolName === 'mermaidDiagramTool');

    return {
      ...inputData!,
      serverlessDiagram: diagramResult?.result || {},
    };
  },
});

// Step 3: Generate Microservices Diagram
const microservicesDiagramStep = createStep({
  id: 'generate-microservices-diagram',
  description: 'Generate microservices architecture diagram',
  inputSchema: z.object({
    requirement: z.string(),
    expectedUsers: z.number(),
    analysis: z.any(),
    serverlessDiagram: z.any(),
  }),
  outputSchema: z.object({
    requirement: z.string(),
    expectedUsers: z.number(),
    analysis: z.any(),
    serverlessDiagram: z.any(),
    microservicesDiagram: z.any(),
  }),
  execute: async ({ inputData, mastra }) => {
    const agent = mastra?.getAgent('architectureAgentLocal') || mastra?.getAgent('architectureAgent');
    if (!agent) throw new Error('No architecture agent found');

    const domain = inputData?.analysis?.parsedRequirement?.domain || 'general';
    
    const response = await agent.generate(
      `Call mermaidDiagramTool with: architectureType="microservices-kubernetes", domain="${domain}", showDataFlow=true, showInfrastructure=true`
    );

    const toolResults = extractToolResults(response);
    const diagramResult = toolResults.find(t => t.toolName === 'mermaidDiagramTool');

    return {
      ...inputData!,
      microservicesDiagram: diagramResult?.result || {},
    };
  },
});

// Step 4: Compare Architectures
const compareStep = createStep({
  id: 'compare-architectures',
  description: 'Compare the two architecture options',
  inputSchema: z.object({
    requirement: z.string(),
    expectedUsers: z.number(),
    analysis: z.any(),
    serverlessDiagram: z.any(),
    microservicesDiagram: z.any(),
  }),
  outputSchema: z.object({
    requirement: z.string(),
    analysis: z.any(),
    serverlessDiagram: z.any(),
    microservicesDiagram: z.any(),
    comparison: z.any(),
  }),
  execute: async ({ inputData, mastra }) => {
    const agent = mastra?.getAgent('architectureAgentLocal') || mastra?.getAgent('architectureAgent');
    if (!agent) throw new Error('No architecture agent found');

    const domain = inputData?.analysis?.parsedRequirement?.domain || 'general';
    const userScale = inputData?.analysis?.parsedRequirement?.userScale || 'medium';
    
    const response = await agent.generate(
      `Call architectureComparisonTool with: architecture1="serverless-event-driven", architecture2="microservices-kubernetes", userScale="${userScale}", domain="${domain}"`
    );

    const toolResults = extractToolResults(response);
    const comparisonResult = toolResults.find(t => t.toolName === 'architectureComparisonTool');

    return {
      requirement: inputData!.requirement,
      analysis: inputData!.analysis,
      serverlessDiagram: inputData!.serverlessDiagram,
      microservicesDiagram: inputData!.microservicesDiagram,
      comparison: comparisonResult?.result || {},
    };
  },
});

// Step 5: Generate Report
const generateReportStep = createStep({
  id: 'generate-report',
  description: 'Generate the final downloadable report',
  inputSchema: z.object({
    requirement: z.string(),
    analysis: z.any(),
    serverlessDiagram: z.any(),
    microservicesDiagram: z.any(),
    comparison: z.any(),
  }),
  outputSchema,
  execute: async ({ inputData }) => {
    // Build tool results array for report generator
    const toolResults = [
      { toolName: 'architectureAnalysisTool', result: inputData?.analysis, input: {} },
      { 
        toolName: 'mermaidDiagramTool', 
        result: inputData?.serverlessDiagram, 
        input: { architectureType: 'serverless-event-driven' } 
      },
      { 
        toolName: 'mermaidDiagramTool', 
        result: inputData?.microservicesDiagram, 
        input: { architectureType: 'microservices-kubernetes' } 
      },
      { toolName: 'architectureComparisonTool', result: inputData?.comparison, input: {} },
    ];

    const report = generateReport(inputData?.requirement || '', toolResults);
    const summary = generateQuickSummary(toolResults);

    return {
      success: true,
      summary,
      report,
      downloadLinks: {
        markdown: `/api/report/download?format=md&id=${Date.now()}`,
        html: `/api/report/download?format=html&id=${Date.now()}`,
      },
    };
  },
});

// Create the workflow
export const completeArchitectureWorkflow = createWorkflow({
  id: 'complete-architecture-workflow',
  description: 'Complete architecture analysis with diagrams and downloadable report',
  inputSchema,
  outputSchema,
})
  .then(analyzeStep)
  .then(serverlessDiagramStep)
  .then(microservicesDiagramStep)
  .then(compareStep)
  .then(generateReportStep);

completeArchitectureWorkflow.commit();
