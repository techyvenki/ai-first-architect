/**
 * Test Script for Architecture Analysis Tools
 * 
 * Run with: node src/test-tools.mjs
 */

// Import tool execute functions directly
import { architectureAnalysisTool } from './mastra/tools/architecture-analysis-tool.js';
import { mermaidDiagramTool } from './mastra/tools/mermaid-diagram-tool.js';
import { architectureComparisonTool } from './mastra/tools/architecture-comparison-tool.js';

async function runTest() {
  const requirement = 'A ride-sharing app for 100k daily users with real-time driver tracking and payment processing';
  
  console.log('🚀 AI-First Architecture Advisor - Tool Test');
  console.log('='.repeat(60));
  console.log(`📋 Requirement: ${requirement}`);
  console.log('='.repeat(60));

  try {
    // Step 1: Analyze
    console.log('\n📊 STEP 1: Analyzing requirements...');
    const analysis = await architectureAnalysisTool.execute({
      context: {
        requirement,
        expectedUsers: 100000,
        domain: 'ride-sharing',
      },
    });
    console.log('✅ Domain:', analysis?.parsedRequirement?.domain);
    console.log('✅ Scale:', analysis?.parsedRequirement?.userScale);
    console.log('✅ Patterns:', analysis?.recommendedPatterns?.slice(0, 3).join(', '));

    // Step 2: Serverless Diagram
    console.log('\n☁️ STEP 2: Generating serverless diagram...');
    const serverless = await mermaidDiagramTool.execute({
      context: {
        architectureType: 'serverless-event-driven',
        domain: 'ride-sharing',
        showDataFlow: true,
        showInfrastructure: true,
      },
    });
    console.log('✅ Serverless diagram generated');
    console.log('   Components:', serverless?.components?.slice(0, 3).join(', '));

    // Step 3: Microservices Diagram
    console.log('\n🐳 STEP 3: Generating microservices diagram...');
    const microservices = await mermaidDiagramTool.execute({
      context: {
        architectureType: 'microservices-kubernetes',
        domain: 'ride-sharing',
        showDataFlow: true,
        showInfrastructure: true,
      },
    });
    console.log('✅ Microservices diagram generated');
    console.log('   Components:', microservices?.components?.slice(0, 3).join(', '));

    // Step 4: Comparison
    console.log('\n⚖️ STEP 4: Comparing architectures...');
    const comparison = await architectureComparisonTool.execute({
      context: {
        architecture1: 'serverless-event-driven',
        architecture2: 'microservices-kubernetes',
        userScale: 'very-large (100K-1M users)',
        domain: 'ride-sharing',
      },
    });
    console.log('✅ Comparison complete');
    console.log('   Recommendation:', comparison?.recommendation);

    // Final Report
    console.log('\n' + '='.repeat(60));
    console.log('📝 FINAL REPORT');
    console.log('='.repeat(60));

    const report = `
## Architecture Analysis Report

### 1. Requirement Analysis
- **Domain:** ${analysis?.parsedRequirement?.domain}
- **User Scale:** ${analysis?.parsedRequirement?.userScale}
- **Core Features:** ${(analysis?.parsedRequirement?.coreFeatures || []).join(', ')}
- **Recommended Patterns:** ${(analysis?.recommendedPatterns || []).slice(0, 5).join(', ')}

### 2. Serverless Architecture (Option A)
\`\`\`mermaid
${serverless?.diagram || 'Diagram not available'}
\`\`\`
- **Pros:** ${(serverless?.pros || []).join(', ')}
- **Cons:** ${(serverless?.cons || []).join(', ')}
- **Cost:** ${serverless?.costEstimate}
- **Team:** ${serverless?.teamSize}

### 3. Microservices Architecture (Option B)
\`\`\`mermaid
${microservices?.diagram || 'Diagram not available'}
\`\`\`
- **Pros:** ${(microservices?.pros || []).join(', ')}
- **Cons:** ${(microservices?.cons || []).join(', ')}
- **Cost:** ${microservices?.costEstimate}
- **Team:** ${microservices?.teamSize}

### 4. Recommendation
**${comparison?.recommendation}**

${comparison?.reasoning}
`;
    
    console.log(report);
    console.log('\n✅ All 4 tools executed successfully!');
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

runTest();
