import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { architectureAnalysisTool } from './architecture-analysis-tool';
import { mermaidDiagramTool } from './mermaid-diagram-tool';
import { architectureComparisonTool } from './architecture-comparison-tool';

/**
 * COMPLETE Architecture Analysis Tool
 * 
 * This is a "mega-tool" that combines ALL architecture tools into ONE.
 * Since Ollama models only call ONE tool per request, this tool
 * internally orchestrates the full workflow.
 * 
 * When the agent calls this single tool, it gets:
 * - Requirement analysis
 * - Serverless architecture diagram
 * - Microservices architecture diagram  
 * - Architecture comparison & recommendation
 */

const inputSchema = z.object({
  requirement: z.string().describe('The application requirement to analyze (e.g., "ride-sharing app for 100k users")'),
  expectedUsers: z.coerce.number().optional().default(100000).describe('Expected number of daily users'),
});

const outputSchema = z.object({
  analysis: z.any().describe('Requirement analysis results'),
  serverlessDiagram: z.string().describe('Mermaid diagram for serverless architecture'),
  microservicesDiagram: z.string().describe('Mermaid diagram for microservices architecture'),
  comparison: z.any().describe('Architecture comparison and recommendation'),
  recommendation: z.string().describe('Which architecture is recommended'),
  summary: z.string().describe('Executive summary of the analysis'),
});

function inferDomain(requirement: string): string {
  const req = requirement.toLowerCase();
  if (req.includes('ride') || req.includes('taxi') || req.includes('uber')) return 'ride-sharing';
  if (req.includes('shop') || req.includes('ecommerce') || req.includes('store')) return 'e-commerce';
  if (req.includes('bank') || req.includes('payment') || req.includes('fintech')) return 'fintech';
  if (req.includes('health') || req.includes('medical') || req.includes('patient')) return 'healthcare';
  if (req.includes('social') || req.includes('chat') || req.includes('message')) return 'social-media';
  if (req.includes('video') || req.includes('stream') || req.includes('media')) return 'streaming';
  return 'general-application';
}

export const completeArchitectureTool = createTool({
  id: 'completeArchitectureTool',
  description: 'COMPLETE architecture analysis - analyzes requirements, generates TWO architecture diagrams (serverless + microservices), compares them, and provides recommendation. USE THIS TOOL for any architecture question.',
  inputSchema,
  outputSchema,
  execute: async ({ requirement, expectedUsers = 100000 }) => {
    console.log('\n🚀 [Complete Tool] Running full architecture analysis...');
    console.log(`📋 Requirement: ${requirement}`);
    console.log(`👥 Users: ${expectedUsers}`);

    // Step 1: Analyze Requirements
    console.log('\n📊 Step 1/4: Analyzing requirements...');
    const analysis = await architectureAnalysisTool.execute({
      requirement,
      expectedUsers,
    });
    
    const domain = analysis?.parsedRequirement?.domain || inferDomain(requirement);
    const userScale = analysis?.parsedRequirement?.userScale || 'medium';
    console.log(`✅ Domain: ${domain}, Scale: ${userScale}`);

    // Step 2: Generate Serverless Diagram
    console.log('\n☁️ Step 2/4: Generating serverless diagram...');
    const serverless = await mermaidDiagramTool.execute({
      architectureType: 'serverless-event-driven',
      domain,
      showDataFlow: true,
      showInfrastructure: true,
    });
    console.log('✅ Serverless diagram generated');

    // Step 3: Generate Microservices Diagram
    console.log('\n🐳 Step 3/4: Generating microservices diagram...');
    const microservices = await mermaidDiagramTool.execute({
      architectureType: 'microservices-kubernetes',
      domain,
      showDataFlow: true,
      showInfrastructure: true,
    });
    console.log('✅ Microservices diagram generated');

    // Step 4: Compare Architectures
    console.log('\n⚖️ Step 4/4: Comparing architectures...');
    const comparison = await architectureComparisonTool.execute({
      architecture1: 'serverless-event-driven',
      architecture2: 'microservices-kubernetes',
      userScale,
      domain,
    });
    console.log('✅ Comparison complete');

    // Build recommendation string
    const recommendedArch = comparison?.recommendation?.preferred || 'Serverless Event-Driven';
    const reasoning = comparison?.recommendation?.reasoning || 'Based on the scale and requirements.';

    // Build executive summary
    const summary = `
## Architecture Analysis for: ${requirement}

### Domain: ${domain}
### Scale: ${userScale} (${expectedUsers.toLocaleString()} users)

### Recommended Patterns:
${(analysis?.recommendedPatterns || ['API Gateway', 'Event-Driven']).map((p: string) => `- ${p}`).join('\n')}

---

## Option A: Serverless Event-Driven
**Cost:** ${comparison?.architecture1?.estimatedCost || '$1,000-5,000/month'}
**Team:** ${comparison?.architecture1?.teamRequirements || '3-6 developers'}
**Time to MVP:** ${comparison?.architecture1?.timeToMvp || '2-4 weeks'}

### Pros:
${(comparison?.architecture1?.pros || ['Auto-scaling', 'Pay-per-use']).slice(0, 4).map((p: string) => `✅ ${p}`).join('\n')}

### Cons:
${(comparison?.architecture1?.cons || ['Cold starts', 'Vendor lock-in']).slice(0, 3).map((c: string) => `❌ ${c}`).join('\n')}

---

## Option B: Microservices on Kubernetes
**Cost:** ${comparison?.architecture2?.estimatedCost || '$5,000-15,000/month'}
**Team:** ${comparison?.architecture2?.teamRequirements || '8-15 developers'}
**Time to MVP:** ${comparison?.architecture2?.timeToMvp || '2-4 months'}

### Pros:
${(comparison?.architecture2?.pros || ['Flexibility', 'Portability']).slice(0, 4).map((p: string) => `✅ ${p}`).join('\n')}

### Cons:
${(comparison?.architecture2?.cons || ['Complexity', 'Higher cost']).slice(0, 3).map((c: string) => `❌ ${c}`).join('\n')}

---

## 🎯 RECOMMENDATION: ${recommendedArch}

${reasoning}
`;

    console.log('\n🎉 [Complete Tool] Analysis finished!');

    return {
      analysis,
      serverlessDiagram: serverless?.mermaidCode || '',
      microservicesDiagram: microservices?.mermaidCode || '',
      comparison,
      recommendation: recommendedArch,
      summary: summary.trim(),
    };
  },
});
