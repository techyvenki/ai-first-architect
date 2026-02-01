import { createStep, createWorkflow } from '@mastra/core/workflows';
import { z } from 'zod';
import { Mastra } from '@mastra/core/mastra';

// Helper function to get agent with fallback
async function generateWithFallback(mastra: Mastra | undefined, prompt: string) {
  if (!mastra) {
    throw new Error('Mastra instance not found');
  }

  const primaryAgent = mastra.getAgent('architectureAgent');
  const fallbackAgent = mastra.getAgent('architectureAgentLocal');

  if (!primaryAgent) {
    throw new Error('Primary architecture agent not found');
  }

  try {
    console.log('🌐 Attempting to use Google Gemini...');
    const response = await primaryAgent.generate(prompt);
    console.log('✅ Google Gemini responded successfully');
    return response;
  } catch (error: any) {
    const errorMessage = error?.message?.toLowerCase() || '';
    const isQuotaOrNetworkError = 
      errorMessage.includes('quota') ||
      errorMessage.includes('rate') ||
      errorMessage.includes('limit') ||
      errorMessage.includes('429') ||
      errorMessage.includes('exceeded') ||
      errorMessage.includes('econnrefused') ||
      errorMessage.includes('timeout') ||
      errorMessage.includes('network');

    if (isQuotaOrNetworkError && fallbackAgent) {
      console.log('⚠️ Google API error, falling back to local Ollama...');
      console.log(`   Error was: ${error.message}`);
      const fallbackResponse = await fallbackAgent.generate(prompt);
      console.log('✅ Ollama responded successfully');
      return fallbackResponse;
    }

    throw error;
  }
}

// Schema definitions
const requirementInputSchema = z.object({
  requirement: z.string().describe('The functional requirement to analyze'),
  expectedUsers: z.number().optional().describe('Expected number of daily users'),
  budgetLevel: z.enum(['startup', 'growth', 'enterprise']).optional(),
  priorities: z.array(z.string()).optional(),
});

const analysisResultSchema = z.object({
  domain: z.string(),
  coreFeatures: z.array(z.string()),
  userScale: z.string(),
  dataRequirements: z.array(z.string()),
  complianceNeeds: z.array(z.string()),
  recommendedArchitectures: z.array(z.string()),
});

const architectureSchema = z.object({
  name: z.string(),
  type: z.string(),
  summary: z.string(),
  pros: z.array(z.string()),
  cons: z.array(z.string()),
  estimatedCost: z.string(),
  teamRequirements: z.string(),
  mermaidDiagram: z.string(),
});

const comparisonSchema = z.object({
  architecture1: architectureSchema,
  architecture2: architectureSchema,
  tradeOffMatrix: z.string(),
  recommendation: z.string(),
  reasoning: z.string(),
});

// Step 1: Analyze Requirements
const analyzeRequirements = createStep({
  id: 'analyze-requirements',
  description: 'Analyzes the functional requirement to extract architectural considerations',
  inputSchema: requirementInputSchema,
  outputSchema: analysisResultSchema,
  execute: async ({ inputData, mastra }) => {
    if (!inputData) {
      throw new Error('Input data not found');
    }

    const prompt = `Analyze this functional requirement and extract key architectural considerations. 
    Only use the analyze-requirements tool and return the analysis.
    
    Requirement: "${inputData.requirement}"
    ${inputData.expectedUsers ? `Expected Users: ${inputData.expectedUsers}` : ''}
    ${inputData.budgetLevel ? `Budget Level: ${inputData.budgetLevel}` : ''}`;

    const response = await generateWithFallback(mastra, prompt);
    
    // Parse the tool call results
    const toolResults = response.toolResults;
    if (toolResults && toolResults.length > 0) {
      const analysisResult = toolResults[0].result;
      return {
        domain: analysisResult.parsedRequirement?.domain || 'general-application',
        coreFeatures: analysisResult.parsedRequirement?.coreFeatures || [],
        userScale: analysisResult.parsedRequirement?.userScale || 'medium',
        dataRequirements: analysisResult.parsedRequirement?.dataRequirements || [],
        complianceNeeds: analysisResult.parsedRequirement?.complianceNeeds || [],
        recommendedArchitectures: selectArchitecturePair(
          analysisResult.parsedRequirement?.userScale || 'medium',
          inputData.budgetLevel
        ),
      };
    }

    // Fallback analysis
    return {
      domain: 'general-application',
      coreFeatures: ['User Management', 'Data Storage', 'API Gateway'],
      userScale: 'medium (1K-10K users)',
      dataRequirements: ['Relational Data', 'Cache/Session'],
      complianceNeeds: [],
      recommendedArchitectures: ['serverless-event-driven', 'microservices-kubernetes'],
    };
  },
});

// Step 2: Generate Architecture 1
const generateArchitecture1 = createStep({
  id: 'generate-architecture-1',
  description: 'Generates the first architectural approach with Mermaid diagram',
  inputSchema: analysisResultSchema,
  outputSchema: architectureSchema,
  execute: async ({ inputData, mastra }) => {
    if (!inputData) {
      throw new Error('Analysis data not found');
    }

    const archType = inputData.recommendedArchitectures[0] || 'serverless-event-driven';
    
    const prompt = `Generate a Mermaid diagram for a ${archType} architecture for the ${inputData.domain} domain.
    Use the generate-mermaid-diagram tool with:
    - architectureType: "${archType}"
    - domain: "${inputData.domain}"
    - showDataFlow: true
    - showInfrastructure: true`;

    const response = await generateWithFallback(mastra, prompt);
    
    const toolResults = response.toolResults;
    if (toolResults && toolResults.length > 0) {
      const diagramResult = toolResults[0].result;
      return {
        name: diagramResult.diagramType || getArchitectureName(archType),
        type: archType,
        summary: diagramResult.description || '',
        pros: getArchitecturePros(archType),
        cons: getArchitectureCons(archType),
        estimatedCost: getEstimatedCost(archType, inputData.userScale),
        teamRequirements: getTeamRequirements(archType),
        mermaidDiagram: diagramResult.mermaidCode || '',
      };
    }

    return generateFallbackArchitecture(archType, inputData.domain, inputData.userScale);
  },
});

// Step 3: Generate Architecture 2
const generateArchitecture2 = createStep({
  id: 'generate-architecture-2',
  description: 'Generates the second architectural approach with Mermaid diagram',
  inputSchema: analysisResultSchema,
  outputSchema: architectureSchema,
  execute: async ({ inputData, mastra }) => {
    if (!inputData) {
      throw new Error('Analysis data not found');
    }

    const archType = inputData.recommendedArchitectures[1] || 'microservices-kubernetes';
    
    const prompt = `Generate a Mermaid diagram for a ${archType} architecture for the ${inputData.domain} domain.
    Use the generate-mermaid-diagram tool with:
    - architectureType: "${archType}"
    - domain: "${inputData.domain}"
    - showDataFlow: true
    - showInfrastructure: true`;

    const response = await generateWithFallback(mastra, prompt);
    
    const toolResults = response.toolResults;
    if (toolResults && toolResults.length > 0) {
      const diagramResult = toolResults[0].result;
      return {
        name: diagramResult.diagramType || getArchitectureName(archType),
        type: archType,
        summary: diagramResult.description || '',
        pros: getArchitecturePros(archType),
        cons: getArchitectureCons(archType),
        estimatedCost: getEstimatedCost(archType, inputData.userScale),
        teamRequirements: getTeamRequirements(archType),
        mermaidDiagram: diagramResult.mermaidCode || '',
      };
    }

    return generateFallbackArchitecture(archType, inputData.domain, inputData.userScale);
  },
});

// Step 4: Compare Architectures
const compareArchitectures = createStep({
  id: 'compare-architectures',
  description: 'Compares both architectures and provides recommendation',
  inputSchema: z.object({
    analysis: analysisResultSchema,
    architecture1: architectureSchema,
    architecture2: architectureSchema,
    priorities: z.array(z.string()).optional(),
  }),
  outputSchema: comparisonSchema,
  execute: async ({ inputData, mastra }) => {
    if (!inputData) {
      throw new Error('Architecture data not found');
    }

    const priorities = inputData.priorities || ['scalability', 'cost'];
    
    const prompt = `Compare these two architectures using the compare-architectures tool:
    - architecture1: "${inputData.architecture1.type}"
    - architecture2: "${inputData.architecture2.type}"
    - userScale: "${inputData.analysis.userScale}"
    - domain: "${inputData.analysis.domain}"
    - priorities: ${JSON.stringify(priorities)}`;

    const response = await generateWithFallback(mastra, prompt);
    
    const toolResults = response.toolResults;
    if (toolResults && toolResults.length > 0) {
      const comparisonResult = toolResults[0].result;
      return {
        architecture1: inputData.architecture1,
        architecture2: inputData.architecture2,
        tradeOffMatrix: comparisonResult.comparisonMatrix || '',
        recommendation: comparisonResult.recommendation?.preferred || inputData.architecture1.name,
        reasoning: comparisonResult.recommendation?.reasoning || '',
      };
    }

    // Fallback comparison
    return {
      architecture1: inputData.architecture1,
      architecture2: inputData.architecture2,
      tradeOffMatrix: generateFallbackMatrix(inputData.architecture1, inputData.architecture2),
      recommendation: inputData.architecture1.name,
      reasoning: 'Based on the requirements analysis, this architecture provides the best balance of scalability, cost, and operational simplicity.',
    };
  },
});

// Step 5: Generate Final Report
const generateReport = createStep({
  id: 'generate-report',
  description: 'Generates a comprehensive architectural report',
  inputSchema: comparisonSchema,
  outputSchema: z.object({
    report: z.string(),
    architecture1Diagram: z.string(),
    architecture2Diagram: z.string(),
    recommendedArchitecture: z.string(),
  }),
  execute: async ({ inputData }) => {
    if (!inputData) {
      throw new Error('Comparison data not found');
    }

    const report = `
# Architecture Analysis Report

## Executive Summary
This report analyzes two architectural approaches for your application and provides a recommendation based on your requirements.

**Recommendation: ${inputData.recommendation}**

${inputData.reasoning}

---

## Architecture Option 1: ${inputData.architecture1.name}

### Summary
${inputData.architecture1.summary}

### Pros
${inputData.architecture1.pros.map(p => `- ${p}`).join('\n')}

### Cons
${inputData.architecture1.cons.map(c => `- ${c}`).join('\n')}

### Cost Estimate
${inputData.architecture1.estimatedCost}

### Team Requirements
${inputData.architecture1.teamRequirements}

### Architecture Diagram
\`\`\`mermaid
${inputData.architecture1.mermaidDiagram}
\`\`\`

---

## Architecture Option 2: ${inputData.architecture2.name}

### Summary
${inputData.architecture2.summary}

### Pros
${inputData.architecture2.pros.map(p => `- ${p}`).join('\n')}

### Cons
${inputData.architecture2.cons.map(c => `- ${c}`).join('\n')}

### Cost Estimate
${inputData.architecture2.estimatedCost}

### Team Requirements
${inputData.architecture2.teamRequirements}

### Architecture Diagram
\`\`\`mermaid
${inputData.architecture2.mermaidDiagram}
\`\`\`

---

## Trade-off Comparison

${inputData.tradeOffMatrix}

---

## Next Steps

1. Review both architectures with your team
2. Consider a proof-of-concept for the recommended approach
3. Plan for migration path if starting with a simpler architecture
4. Set up monitoring and observability from day one
`;

    return {
      report,
      architecture1Diagram: inputData.architecture1.mermaidDiagram,
      architecture2Diagram: inputData.architecture2.mermaidDiagram,
      recommendedArchitecture: inputData.recommendation,
    };
  },
});

// Helper functions
function selectArchitecturePair(userScale: string, budgetLevel?: string): string[] {
  if (userScale.includes('small') || budgetLevel === 'startup') {
    return ['serverless-event-driven', 'monolith-modular'];
  }
  if (userScale.includes('massive') || budgetLevel === 'enterprise') {
    return ['microservices-kubernetes', 'hybrid-cloud'];
  }
  return ['serverless-event-driven', 'microservices-kubernetes'];
}

function getArchitectureName(type: string): string {
  const names: Record<string, string> = {
    'serverless-event-driven': 'Serverless Event-Driven Architecture',
    'microservices-kubernetes': 'Microservices on Kubernetes',
    'monolith-modular': 'Modular Monolith',
    'hybrid-cloud': 'Hybrid Cloud Architecture',
    'edge-computing': 'Edge Computing Architecture',
  };
  return names[type] || type;
}

function getArchitecturePros(type: string): string[] {
  const pros: Record<string, string[]> = {
    'serverless-event-driven': [
      'Zero infrastructure management',
      'Automatic scaling',
      'Pay-per-execution pricing',
      'Built-in high availability',
    ],
    'microservices-kubernetes': [
      'Technology flexibility per service',
      'Independent scaling',
      'Fault isolation',
      'Vendor-agnostic',
    ],
    'monolith-modular': [
      'Simple deployment',
      'Easy debugging',
      'Lower infrastructure cost',
      'Faster initial development',
    ],
    'hybrid-cloud': [
      'Data sovereignty compliance',
      'Gradual migration path',
      'Best-of-breed services',
      'Cost optimization',
    ],
    'edge-computing': [
      'Ultra-low latency',
      'Reduced bandwidth costs',
      'Works offline',
      'Real-time processing',
    ],
  };
  return pros[type] || [];
}

function getArchitectureCons(type: string): string[] {
  const cons: Record<string, string[]> = {
    'serverless-event-driven': [
      'Cold start latency',
      'Vendor lock-in',
      'Complex debugging',
      'Execution time limits',
    ],
    'microservices-kubernetes': [
      'High operational complexity',
      'Requires DevOps expertise',
      'Network latency',
      'Higher base cost',
    ],
    'monolith-modular': [
      'Scaling limitations',
      'Technology constraints',
      'Single point of failure',
      'Harder to scale team',
    ],
    'hybrid-cloud': [
      'Complex networking',
      'Data sync challenges',
      'Multiple skill sets needed',
      'Higher operational overhead',
    ],
    'edge-computing': [
      'Complex distributed state',
      'Edge hardware management',
      'Difficult debugging',
      'Deployment complexity',
    ],
  };
  return cons[type] || [];
}

function getEstimatedCost(type: string, userScale: string): string {
  const baseCosts: Record<string, string> = {
    'serverless-event-driven': '$500-2,000/month',
    'microservices-kubernetes': '$3,000-10,000/month',
    'monolith-modular': '$200-1,000/month',
    'hybrid-cloud': '$10,000-50,000/month',
    'edge-computing': '$5,000-20,000/month',
  };
  return `${baseCosts[type] || 'Varies'} (based on ${userScale})`;
}

function getTeamRequirements(type: string): string {
  const teams: Record<string, string> = {
    'serverless-event-driven': '2-5 developers with cloud expertise',
    'microservices-kubernetes': '8-15 developers + dedicated DevOps team',
    'monolith-modular': '2-6 developers',
    'hybrid-cloud': '10-20 developers + infrastructure specialists',
    'edge-computing': '5-12 developers + IoT specialists',
  };
  return teams[type] || 'Varies based on scope';
}

function generateFallbackArchitecture(type: string, domain: string, userScale: string) {
  return {
    name: getArchitectureName(type),
    type,
    summary: `A ${getArchitectureName(type)} optimized for ${domain} workloads.`,
    pros: getArchitecturePros(type),
    cons: getArchitectureCons(type),
    estimatedCost: getEstimatedCost(type, userScale),
    teamRequirements: getTeamRequirements(type),
    mermaidDiagram: `graph TB
    A[Client] --> B[API Gateway]
    B --> C[Services]
    C --> D[(Database)]`,
  };
}

function generateFallbackMatrix(arch1: any, arch2: any): string {
  return `| Category | ${arch1.name} | ${arch2.name} |
|----------|------------|------------|
| Scalability | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| Cost | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ |
| Complexity | ⭐⭐ | ⭐⭐⭐⭐ |
| Time to MVP | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ |`;
}

// Workflow definition
export const architectureWorkflow = createWorkflow({
  id: 'architecture-design-workflow',
  description: 'Complete workflow to analyze requirements and generate two architectural approaches with trade-offs',
  inputSchema: requirementInputSchema,
  outputSchema: z.object({
    report: z.string(),
    architecture1Diagram: z.string(),
    architecture2Diagram: z.string(),
    recommendedArchitecture: z.string(),
  }),
})
  .then(analyzeRequirements)
  .then((prev) => {
    // Run both architecture generations in parallel
    return {
      analysis: prev,
      arch1Promise: generateArchitecture1,
      arch2Promise: generateArchitecture2,
    };
  })
  .then(generateArchitecture1)
  .then(generateArchitecture2)
  .then(compareArchitectures)
  .then(generateReport);

// Export individual steps for testing
export const workflowSteps = {
  analyzeRequirements,
  generateArchitecture1,
  generateArchitecture2,
  compareArchitectures,
  generateReport,
};
