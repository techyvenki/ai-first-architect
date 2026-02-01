import { Agent } from '@mastra/core/agent';
import { Memory } from '@mastra/memory';
import { createOllama } from 'ollama-ai-provider-v2';
import { architectureAnalysisTool } from '../tools/architecture-analysis-tool';
import { mermaidDiagramTool } from '../tools/mermaid-diagram-tool';
import { architectureComparisonTool } from '../tools/architecture-comparison-tool';

// Create Ollama provider
const ollama = createOllama({
  baseURL: 'http://localhost:11434/api',
});

const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'qwen2.5:14b';

/**
 * Orchestrated Architecture Analysis
 * 
 * Since Ollama models don't chain tool calls well, this function
 * manually orchestrates the full workflow by calling each tool
 * in sequence and then generating a summary.
 */
export async function runCompleteArchitectureAnalysis(
  requirement: string,
  expectedUsers: number = 100000
): Promise<{
  analysis: any;
  serverlessDiagram: any;
  microservicesDiagram: any;
  comparison: any;
  summary: string;
  htmlReport: string;
}> {
  console.log('🚀 Starting orchestrated architecture analysis...');
  console.log(`📋 Requirement: ${requirement}`);
  console.log(`👥 Expected Users: ${expectedUsers}`);

  const inferredDomain = inferDomain(requirement);

  // Step 1: Analyze Requirements
  console.log('\n📊 Step 1: Analyzing requirements...');
  const analysisResult = await architectureAnalysisTool.execute({
    requirement,
    expectedUsers,
  });
  console.log('✅ Analysis complete:', analysisResult?.parsedRequirement?.domain);

  const domain = analysisResult?.parsedRequirement?.domain || inferredDomain;
  const userScale = analysisResult?.parsedRequirement?.userScale || 'medium';

  // Step 2: Generate Serverless Diagram
  console.log('\n☁️ Step 2: Generating serverless diagram...');
  const serverlessResult = await mermaidDiagramTool.execute({
    architectureType: 'serverless-event-driven',
    domain,
    showDataFlow: true,
    showInfrastructure: true,
  });
  console.log('✅ Serverless diagram generated');

  // Step 3: Generate Microservices Diagram
  console.log('\n🐳 Step 3: Generating microservices diagram...');
  const microservicesResult = await mermaidDiagramTool.execute({
    architectureType: 'microservices-kubernetes',
    domain,
    showDataFlow: true,
    showInfrastructure: true,
  });
  console.log('✅ Microservices diagram generated');

  // Step 4: Compare Architectures
  console.log('\n⚖️ Step 4: Comparing architectures...');
  const comparisonResult = await architectureComparisonTool.execute({
    architecture1: 'serverless-event-driven',
    architecture2: 'microservices-kubernetes',
    userScale,
    domain,
  });
  console.log('✅ Comparison complete');

  // Step 5: Generate Summary
  console.log('\n📝 Step 5: Generating summary...');
  const summary = generateSummary(
    requirement,
    analysisResult,
    serverlessResult,
    microservicesResult,
    comparisonResult
  );

  const htmlReport = generateHTMLReport(
    requirement,
    analysisResult,
    serverlessResult,
    microservicesResult,
    comparisonResult
  );

  console.log('\n🎉 Architecture analysis complete!');

  return {
    analysis: analysisResult,
    serverlessDiagram: serverlessResult,
    microservicesDiagram: microservicesResult,
    comparison: comparisonResult,
    summary,
    htmlReport,
  };
}

function inferDomain(requirement: string): string {
  const req = requirement.toLowerCase();
  if (req.includes('ride') || req.includes('taxi') || req.includes('uber')) return 'ride-sharing';
  if (req.includes('shop') || req.includes('ecommerce') || req.includes('store')) return 'e-commerce';
  if (req.includes('bank') || req.includes('payment') || req.includes('fintech')) return 'fintech';
  if (req.includes('health') || req.includes('medical') || req.includes('patient')) return 'healthcare';
  if (req.includes('social') || req.includes('chat') || req.includes('message')) return 'social-media';
  if (req.includes('video') || req.includes('stream') || req.includes('media')) return 'streaming';
  if (req.includes('iot') || req.includes('sensor') || req.includes('device')) return 'iot';
  return 'general-application';
}

function generateSummary(
  requirement: string,
  analysis: any,
  serverless: any,
  microservices: any,
  comparison: any
): string {
  const parsed = analysis?.parsedRequirement || {};
  
  return `# Architecture Analysis Report

## Original Requirement
> ${requirement}

---

## 1. Requirement Analysis

| Aspect | Details |
|--------|---------|
| **Domain** | ${parsed.domain || 'N/A'} |
| **User Scale** | ${parsed.userScale || 'N/A'} |
| **Core Features** | ${(parsed.coreFeatures || []).join(', ') || 'N/A'} |
| **Data Requirements** | ${(parsed.dataRequirements || []).join(', ') || 'N/A'} |

### Recommended Patterns
${(analysis?.recommendedPatterns || []).map((p: string) => `- ${p}`).join('\n') || '- Standard patterns'}

### Scalability Profile
- **Read/Write Ratio:** ${analysis?.scalabilityProfile?.readWriteRatio || 'N/A'}
- **Peak Load:** ${analysis?.scalabilityProfile?.peakLoadPattern || 'N/A'}
- **Growth Rate:** ${analysis?.scalabilityProfile?.dataGrowthRate || 'N/A'}

---

## 2. Architecture Option A: Serverless Event-Driven

### Diagram
\`\`\`mermaid
${serverless?.mermaidCode || serverless?.diagram || 'graph TB\n    A[Client] --> B[API Gateway]\n    B --> C[Lambda]\n    C --> D[(DynamoDB)]'}
\`\`\`

### Summary
${comparison?.architecture1?.summary || 'Event-driven serverless architecture for automatic scaling.'}

### Components
${(serverless?.components || comparison?.architecture1?.bestFor || ['AWS Lambda', 'API Gateway', 'DynamoDB', 'EventBridge']).map((c: string) => `- ${c}`).join('\n')}

### Pros
${(comparison?.architecture1?.pros || serverless?.pros || ['Auto-scaling', 'Pay-per-use', 'Low ops overhead']).map((p: string) => `✅ ${p}`).join('\n')}

### Cons
${(comparison?.architecture1?.cons || serverless?.cons || ['Cold starts', 'Vendor lock-in', 'Complex debugging']).map((c: string) => `❌ ${c}`).join('\n')}

### Estimates
- **Cost:** ${comparison?.architecture1?.estimatedCost || serverless?.costEstimate || '$500-2,000/month'}
- **Team:** ${comparison?.architecture1?.teamRequirements || serverless?.teamSize || '3-4 developers'}
- **Time to MVP:** ${comparison?.architecture1?.timeToMvp || '2-4 weeks'}

---

## 3. Architecture Option B: Microservices on Kubernetes

### Diagram
\`\`\`mermaid
${microservices?.mermaidCode || microservices?.diagram || 'graph TB\n    A[Client] --> B[Load Balancer]\n    B --> C[API Gateway]\n    C --> D[Services]\n    D --> E[(PostgreSQL)]'}
\`\`\`

### Summary
${comparison?.architecture2?.summary || 'Container-orchestrated microservices for fine-grained control.'}

### Components
${(microservices?.components || comparison?.architecture2?.bestFor || ['Kubernetes', 'Kafka', 'PostgreSQL', 'Redis']).map((c: string) => `- ${c}`).join('\n')}

### Pros
${(comparison?.architecture2?.pros || microservices?.pros || ['Tech flexibility', 'Independent scaling', 'Easier testing']).map((p: string) => `✅ ${p}`).join('\n')}

### Cons
${(comparison?.architecture2?.cons || microservices?.cons || ['Higher complexity', 'DevOps expertise needed', 'Higher cost']).map((c: string) => `❌ ${c}`).join('\n')}

### Estimates
- **Cost:** ${comparison?.architecture2?.estimatedCost || microservices?.costEstimate || '$2,000-5,000/month'}
- **Team:** ${comparison?.architecture2?.teamRequirements || microservices?.teamSize || '5-7 developers'}
- **Time to MVP:** ${comparison?.architecture2?.timeToMvp || '2-4 months'}

---

## 4. Comparison & Recommendation

### Recommendation
**${typeof comparison?.recommendation === 'object' ? comparison.recommendation.preferred : (comparison?.recommendation || 'See detailed analysis')}**

### Reasoning
${typeof comparison?.recommendation === 'object' ? comparison.recommendation.reasoning : (comparison?.reasoning || 'Based on the requirements and scale, choose the architecture that best fits your team expertise and budget.')}

### Migration Path
${typeof comparison?.recommendation === 'object' ? comparison.recommendation.migrationPath || '' : ''}

### Cost Comparison
| Architecture | Estimated Monthly Cost | Team Size |
|-------------|----------------------|-----------|
| Serverless | ${comparison?.architecture1?.estimatedCost || 'N/A'} | ${comparison?.architecture1?.teamRequirements || 'N/A'} |
| Microservices | ${comparison?.architecture2?.estimatedCost || 'N/A'} | ${comparison?.architecture2?.teamRequirements || 'N/A'} |

---

*Generated by AI-First Architecture Advisor*
`;
}

function generateHTMLReport(
  requirement: string,
  analysis: any,
  serverless: any,
  microservices: any,
  comparison: any
): string {
  const parsed = analysis?.parsedRequirement || {};
  const serverlessDiagram = serverless?.diagram || '';
  const microservicesDiagram = microservices?.diagram || '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Architecture Analysis Report</title>
  <script src="https://cdn.jsdelivr.net/npm/mermaid/dist/mermaid.min.js"></script>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f5f5f5; color: #333; line-height: 1.6; }
    .container { max-width: 1000px; margin: 0 auto; padding: 2rem; }
    .header { background: linear-gradient(135deg, #667eea, #764ba2); color: white; padding: 2rem; border-radius: 1rem; margin-bottom: 2rem; text-align: center; }
    .header h1 { font-size: 2rem; }
    .card { background: white; border-radius: 1rem; padding: 1.5rem; margin-bottom: 1.5rem; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
    .card h2 { color: #667eea; margin-bottom: 1rem; border-bottom: 2px solid #667eea; padding-bottom: 0.5rem; }
    .diagram { background: #fafafa; padding: 1rem; border-radius: 0.5rem; margin: 1rem 0; overflow-x: auto; }
    .mermaid { text-align: center; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    .pros li { color: #22c55e; }
    .cons li { color: #ef4444; }
    ul { list-style: none; }
    li { padding: 0.25rem 0; }
    .recommendation { background: linear-gradient(135deg, #ecfdf5, #d1fae5); border: 2px solid #22c55e; padding: 1.5rem; border-radius: 1rem; }
    .btn { background: #667eea; color: white; border: none; padding: 0.75rem 1.5rem; border-radius: 0.5rem; cursor: pointer; margin: 0.5rem; font-size: 1rem; }
    .btn:hover { background: #5a67d8; }
    .actions { text-align: center; margin: 2rem 0; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 0.75rem; text-align: left; border-bottom: 1px solid #eee; }
    th { background: #f5f5f5; }
    @media print { .actions { display: none; } }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🏗️ Architecture Analysis Report</h1>
      <p>${new Date().toLocaleDateString()}</p>
    </div>

    <div class="card">
      <h2>📋 Requirement</h2>
      <p><strong>${requirement}</strong></p>
    </div>

    <div class="actions">
      <button class="btn" onclick="window.print()">🖨️ Print Report</button>
      <button class="btn" onclick="downloadHTML()">💾 Download HTML</button>
    </div>

    <div class="card">
      <h2>📊 1. Requirement Analysis</h2>
      <table>
        <tr><th>Aspect</th><th>Details</th></tr>
        <tr><td>Domain</td><td>${parsed.domain || 'N/A'}</td></tr>
        <tr><td>User Scale</td><td>${parsed.userScale || 'N/A'}</td></tr>
        <tr><td>Core Features</td><td>${(parsed.coreFeatures || []).join(', ') || 'N/A'}</td></tr>
      </table>
      <h3 style="margin-top:1rem;">Recommended Patterns</h3>
      <ul>${(analysis?.recommendedPatterns || ['API Gateway', 'Event-Driven']).map((p: string) => `<li>• ${p}</li>`).join('')}</ul>
    </div>

    <div class="card">
      <h2>☁️ 2. Serverless Event-Driven</h2>
      <div class="diagram">
        <div class="mermaid">${serverlessDiagram || 'graph TB\n    A[Client] --> B[API Gateway]\n    B --> C[Lambda]\n    C --> D[(DynamoDB)]'}</div>
      </div>
      <div class="grid">
        <div>
          <h3>✅ Pros</h3>
          <ul class="pros">${(serverless?.pros || ['Auto-scaling', 'Pay-per-use', 'Low overhead']).map((p: string) => `<li>✅ ${p}</li>`).join('')}</ul>
        </div>
        <div>
          <h3>❌ Cons</h3>
          <ul class="cons">${(serverless?.cons || ['Cold starts', 'Vendor lock-in']).map((c: string) => `<li>❌ ${c}</li>`).join('')}</ul>
        </div>
      </div>
      <p><strong>Cost:</strong> ${serverless?.costEstimate || '$500-2,000/month'} | <strong>Team:</strong> ${serverless?.teamSize || '3-4 devs'}</p>
    </div>

    <div class="card">
      <h2>🐳 3. Microservices on Kubernetes</h2>
      <div class="diagram">
        <div class="mermaid">${microservicesDiagram || 'graph TB\n    A[Client] --> B[LB]\n    B --> C[Gateway]\n    C --> D[Services]\n    D --> E[(DB)]'}</div>
      </div>
      <div class="grid">
        <div>
          <h3>✅ Pros</h3>
          <ul class="pros">${(microservices?.pros || ['Flexibility', 'Independent scaling']).map((p: string) => `<li>✅ ${p}</li>`).join('')}</ul>
        </div>
        <div>
          <h3>❌ Cons</h3>
          <ul class="cons">${(microservices?.cons || ['Higher complexity', 'DevOps needed']).map((c: string) => `<li>❌ ${c}</li>`).join('')}</ul>
        </div>
      </div>
      <p><strong>Cost:</strong> ${microservices?.costEstimate || '$2,000-5,000/month'} | <strong>Team:</strong> ${microservices?.teamSize || '5-7 devs'}</p>
    </div>

    <div class="card">
      <h2>⚖️ 4. Recommendation</h2>
      <div class="recommendation">
        <h3>${comparison?.recommendation || 'Based on your requirements...'}</h3>
        <p style="margin-top:1rem;">${comparison?.reasoning || 'Choose the architecture that best matches your team skills and budget constraints.'}</p>
      </div>
    </div>
  </div>

  <script>
    mermaid.initialize({ startOnLoad: true, theme: 'default' });
    function downloadHTML() {
      const blob = new Blob([document.documentElement.outerHTML], { type: 'text/html' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'architecture-report.html';
      a.click();
    }
  </script>
</body>
</html>`;
}

// Create a simple agent for direct questions (without tool chaining)
export const architectureAgentSimple = new Agent({
  id: 'architecture-agent-simple',
  name: 'AI Architecture Advisor (Simple)',
  instructions: `You are an expert software architect. Respond ONLY in English.
When asked about architecture, provide clear recommendations with:
1. Requirement analysis
2. Two architecture options (serverless vs microservices)
3. Mermaid diagrams for each
4. Pros and cons
5. Final recommendation

Be direct and professional.`,
  model: ollama(OLLAMA_MODEL),
  tools: {},  // No tools - direct response
  memory: new Memory(),
});
