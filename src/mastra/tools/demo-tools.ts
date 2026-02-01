import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { architectureAnalysisTool } from './architecture-analysis-tool';
import { mermaidDiagramTool } from './mermaid-diagram-tool';
import { architectureComparisonTool } from './architecture-comparison-tool';

/**
 * Individual Demo Tools
 * 
 * These tools wrap the existing tools but add logging and structured output
 * so that the demo UI can show each tool being called individually.
 */

// ============================================================================
// TOOL 1: Analyze Requirements
// ============================================================================
const analyzeInputSchema = z.object({
  requirement: z.string().describe('The application requirement to analyze'),
  expectedUsers: z.coerce.number().optional().default(100000).describe('Expected number of daily users'),
});

export const analyzeRequirementsTool = createTool({
  id: 'analyzeRequirementsTool',
  description: 'STEP 1: Analyze application requirements. Extracts domain, features, scale, and recommended patterns. Call this FIRST before any diagram generation.',
  inputSchema: analyzeInputSchema,
  outputSchema: z.object({
    domain: z.string(),
    userScale: z.string(),
    coreFeatures: z.array(z.string()),
    recommendedPatterns: z.array(z.string()),
    dataRequirements: z.array(z.string()),
    scalabilityProfile: z.any(),
  }),
  execute: async ({ requirement, expectedUsers = 100000 }) => {
    console.log('\n🔍 [Tool 1] analyzeRequirementsTool called');
    console.log(`   📋 Requirement: "${requirement}"`);
    console.log(`   👥 Expected Users: ${expectedUsers}`);
    
    const result = await architectureAnalysisTool.execute({ requirement, expectedUsers });
    
    console.log(`   ✅ Domain detected: ${result.parsedRequirement.domain}`);
    console.log(`   ✅ Scale: ${result.parsedRequirement.userScale}`);
    console.log(`   ✅ Features: ${result.parsedRequirement.coreFeatures.slice(0, 3).join(', ')}`);
    
    return {
      domain: result.parsedRequirement.domain,
      userScale: result.parsedRequirement.userScale,
      coreFeatures: result.parsedRequirement.coreFeatures,
      recommendedPatterns: result.recommendedPatterns,
      dataRequirements: result.parsedRequirement.dataRequirements,
      scalabilityProfile: result.scalabilityProfile,
    };
  },
});

// ============================================================================
// TOOL 2: Generate Serverless Diagram
// ============================================================================
const serverlessInputSchema = z.object({
  domain: z.string().describe('Application domain from analysis (e.g., "ride-sharing", "e-commerce")'),
});

export const generateServerlessDiagramTool = createTool({
  id: 'generateServerlessDiagramTool',
  description: 'STEP 2A: Generate a Serverless Event-Driven architecture diagram. Requires domain from analyzeRequirementsTool.',
  inputSchema: serverlessInputSchema,
  outputSchema: z.object({
    architectureType: z.string(),
    mermaidCode: z.string(),
    description: z.string(),
    keyComponents: z.array(z.object({ name: z.string(), purpose: z.string() })),
  }),
  execute: async ({ domain }) => {
    console.log('\n☁️ [Tool 2A] generateServerlessDiagramTool called');
    console.log(`   🏷️ Domain: "${domain}"`);
    
    const result = await mermaidDiagramTool.execute({
      architectureType: 'serverless-event-driven',
      domain,
      showDataFlow: true,
      showInfrastructure: true,
    });
    
    console.log(`   ✅ Diagram type: ${result.diagramType}`);
    console.log(`   ✅ Components: ${result.keyComponents.length}`);
    console.log(`   ✅ Mermaid code: ${result.mermaidCode.length} chars`);
    
    return {
      architectureType: 'Serverless Event-Driven',
      mermaidCode: result.mermaidCode,
      description: result.description,
      keyComponents: result.keyComponents,
    };
  },
});

// ============================================================================
// TOOL 3: Generate Microservices Diagram
// ============================================================================
const microservicesInputSchema = z.object({
  domain: z.string().describe('Application domain from analysis (e.g., "ride-sharing", "e-commerce")'),
});

export const generateMicroservicesDiagramTool = createTool({
  id: 'generateMicroservicesDiagramTool',
  description: 'STEP 2B: Generate a Microservices on Kubernetes architecture diagram. Requires domain from analyzeRequirementsTool.',
  inputSchema: microservicesInputSchema,
  outputSchema: z.object({
    architectureType: z.string(),
    mermaidCode: z.string(),
    description: z.string(),
    keyComponents: z.array(z.object({ name: z.string(), purpose: z.string() })),
  }),
  execute: async ({ domain }) => {
    console.log('\n🐳 [Tool 3] generateMicroservicesDiagramTool called');
    console.log(`   🏷️ Domain: "${domain}"`);
    
    const result = await mermaidDiagramTool.execute({
      architectureType: 'microservices-kubernetes',
      domain,
      showDataFlow: true,
      showInfrastructure: true,
    });
    
    console.log(`   ✅ Diagram type: ${result.diagramType}`);
    console.log(`   ✅ Components: ${result.keyComponents.length}`);
    console.log(`   ✅ Mermaid code: ${result.mermaidCode.length} chars`);
    
    return {
      architectureType: 'Microservices on Kubernetes',
      mermaidCode: result.mermaidCode,
      description: result.description,
      keyComponents: result.keyComponents,
    };
  },
});

// ============================================================================
// TOOL 4: Compare Architectures
// ============================================================================
const compareInputSchema = z.object({
  domain: z.string().describe('Application domain'),
  userScale: z.string().describe('User scale from analysis (e.g., "large (10K-100K users)")'),
});

export const compareArchitecturesTool = createTool({
  id: 'compareArchitecturesTool',
  description: 'STEP 3: Compare Serverless vs Microservices architectures. Requires domain and userScale from analyzeRequirementsTool.',
  inputSchema: compareInputSchema,
  outputSchema: z.object({
    serverless: z.object({
      estimatedCost: z.string(),
      teamSize: z.string(),
      timeToMvp: z.string(),
      pros: z.array(z.string()),
      cons: z.array(z.string()),
    }),
    microservices: z.object({
      estimatedCost: z.string(),
      teamSize: z.string(),
      timeToMvp: z.string(),
      pros: z.array(z.string()),
      cons: z.array(z.string()),
    }),
    recommendation: z.string(),
    reasoning: z.string(),
  }),
  execute: async ({ domain, userScale }) => {
    console.log('\n⚖️ [Tool 4] compareArchitecturesTool called');
    console.log(`   🏷️ Domain: "${domain}"`);
    console.log(`   📊 Scale: "${userScale}"`);
    
    const result = await architectureComparisonTool.execute({
      architecture1: 'serverless-event-driven',
      architecture2: 'microservices-kubernetes',
      userScale,
      domain,
    });
    
    console.log(`   ✅ Recommendation: ${result.recommendation.preferred}`);
    console.log(`   ✅ Serverless cost: ${result.architecture1.estimatedCost}`);
    console.log(`   ✅ Microservices cost: ${result.architecture2.estimatedCost}`);
    
    return {
      serverless: {
        estimatedCost: result.architecture1.estimatedCost,
        teamSize: result.architecture1.teamRequirements,
        timeToMvp: result.architecture1.timeToMvp,
        pros: result.architecture1.pros.slice(0, 5),
        cons: result.architecture1.cons.slice(0, 4),
      },
      microservices: {
        estimatedCost: result.architecture2.estimatedCost,
        teamSize: result.architecture2.teamRequirements,
        timeToMvp: result.architecture2.timeToMvp,
        pros: result.architecture2.pros.slice(0, 5),
        cons: result.architecture2.cons.slice(0, 4),
      },
      recommendation: result.recommendation.preferred,
      reasoning: result.recommendation.reasoning,
    };
  },
});

// ============================================================================
// TOOL 5: Generate Final Summary
// ============================================================================
const summaryInputSchema = z.object({
  requirement: z.string().describe('Original requirement'),
  domain: z.string().describe('Detected domain'),
  userScale: z.string().describe('User scale'),
  recommendation: z.string().describe('Recommended architecture'),
  reasoning: z.string().describe('Reasoning for recommendation'),
});

export const generateSummaryTool = createTool({
  id: 'generateSummaryTool',
  description: 'STEP 4 (FINAL): Generate executive summary. Call this LAST after all other tools.',
  inputSchema: summaryInputSchema,
  outputSchema: z.object({
    summary: z.string(),
  }),
  execute: async ({ requirement, domain, userScale, recommendation, reasoning }) => {
    console.log('\n📝 [Tool 5] generateSummaryTool called');
    console.log(`   📋 Generating final summary...`);
    
    const summary = `
# Architecture Analysis Complete ✅

## Project: ${requirement}
- **Domain:** ${domain}
- **Scale:** ${userScale}

## Recommendation: ${recommendation}

### Why?
${reasoning}

---
*Analysis complete. View the diagrams in the respective tabs.*
`;
    
    console.log(`   ✅ Summary generated: ${summary.length} chars`);
    
    return { summary: summary.trim() };
  },
});

// Export all demo tools
export const demoTools = {
  analyzeRequirementsTool,
  generateServerlessDiagramTool,
  generateMicroservicesDiagramTool,
  compareArchitecturesTool,
  generateSummaryTool,
};
