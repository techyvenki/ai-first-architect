/**
 * Architecture Report Generator
 * 
 * Processes tool results and generates formatted reports with Mermaid diagrams
 */

export interface ToolResult {
  toolName: string;
  result: any;
  input: any;
}

export interface ArchitectureReport {
  title: string;
  timestamp: string;
  requirement: string;
  analysis: {
    domain: string;
    userScale: string;
    coreFeatures: string[];
    dataRequirements: string[];
    recommendedPatterns: string[];
    scalabilityProfile: any;
  };
  architectures: {
    serverless?: {
      name: string;
      diagram: string;
      components: string[];
      pros: string[];
      cons: string[];
      costEstimate: string;
      teamSize: string;
    };
    microservices?: {
      name: string;
      diagram: string;
      components: string[];
      pros: string[];
      cons: string[];
      costEstimate: string;
      teamSize: string;
    };
  };
  comparison?: {
    recommendation: string;
    reasoning: string;
    tradeOffMatrix: any;
  };
  markdown: string;
  html: string;
}

/**
 * Extract tool results from agent response
 */
export function extractToolResults(agentResponse: any): ToolResult[] {
  const toolResults: ToolResult[] = [];
  
  // Handle different response formats
  if (agentResponse.toolResults) {
    for (const tr of agentResponse.toolResults) {
      toolResults.push({
        toolName: tr.toolName || tr.payload?.toolName,
        result: tr.result || tr.payload?.result,
        input: tr.input || tr.payload?.args,
      });
    }
  }
  
  // Also check messages for tool results
  if (agentResponse.messages) {
    for (const msg of agentResponse.messages) {
      if (msg.content?.toolInvocations) {
        for (const inv of msg.content.toolInvocations) {
          if (inv.state === 'result') {
            toolResults.push({
              toolName: inv.toolName,
              result: inv.result,
              input: inv.args,
            });
          }
        }
      }
    }
  }
  
  return toolResults;
}

/**
 * Generate a structured report from tool results
 */
export function generateReport(
  requirement: string,
  toolResults: ToolResult[]
): ArchitectureReport {
  const report: ArchitectureReport = {
    title: 'Architecture Analysis Report',
    timestamp: new Date().toISOString(),
    requirement,
    analysis: {
      domain: '',
      userScale: '',
      coreFeatures: [],
      dataRequirements: [],
      recommendedPatterns: [],
      scalabilityProfile: {},
    },
    architectures: {},
    markdown: '',
    html: '',
  };

  // Process each tool result
  for (const tr of toolResults) {
    if (tr.toolName === 'architectureAnalysisTool' && tr.result) {
      const parsed = tr.result.parsedRequirement || tr.result;
      report.analysis = {
        domain: parsed.domain || 'general-application',
        userScale: parsed.userScale || 'medium',
        coreFeatures: parsed.coreFeatures || [],
        dataRequirements: parsed.dataRequirements || [],
        recommendedPatterns: tr.result.recommendedPatterns || [],
        scalabilityProfile: tr.result.scalabilityProfile || {},
      };
    }
    
    if (tr.toolName === 'mermaidDiagramTool' && tr.result) {
      const archType = tr.input?.architectureType || '';
      const diagramData = {
        name: tr.result.name || archType,
        diagram: tr.result.diagram || '',
        components: tr.result.components || [],
        pros: tr.result.pros || [],
        cons: tr.result.cons || [],
        costEstimate: tr.result.costEstimate || 'Contact for estimate',
        teamSize: tr.result.teamSize || 'Varies',
      };
      
      if (archType.includes('serverless')) {
        report.architectures.serverless = diagramData;
      } else if (archType.includes('microservices') || archType.includes('kubernetes')) {
        report.architectures.microservices = diagramData;
      }
    }
    
    if (tr.toolName === 'architectureComparisonTool' && tr.result) {
      report.comparison = {
        recommendation: tr.result.recommendation || '',
        reasoning: tr.result.reasoning || '',
        tradeOffMatrix: tr.result.tradeOffMatrix || tr.result.comparisonMatrix || {},
      };
    }
  }

  // Generate Markdown
  report.markdown = generateMarkdown(report);
  
  // Generate HTML with rendered Mermaid
  report.html = generateHTML(report);

  return report;
}

/**
 * Generate Markdown report
 */
function generateMarkdown(report: ArchitectureReport): string {
  let md = `# ${report.title}

**Generated:** ${new Date(report.timestamp).toLocaleString()}

---

## Original Requirement
> ${report.requirement}

---

## 1. Requirement Analysis

| Aspect | Details |
|--------|---------|
| **Domain** | ${report.analysis.domain} |
| **User Scale** | ${report.analysis.userScale} |
| **Core Features** | ${report.analysis.coreFeatures.join(', ') || 'N/A'} |
| **Data Requirements** | ${report.analysis.dataRequirements.join(', ') || 'N/A'} |

### Recommended Patterns
${report.analysis.recommendedPatterns.map(p => `- ${p}`).join('\n') || '- Standard patterns apply'}

### Scalability Profile
- **Read/Write Ratio:** ${report.analysis.scalabilityProfile?.readWriteRatio || 'N/A'}
- **Peak Load Pattern:** ${report.analysis.scalabilityProfile?.peakLoadPattern || 'N/A'}
- **Data Growth Rate:** ${report.analysis.scalabilityProfile?.dataGrowthRate || 'N/A'}

---

## 2. Architecture Option A: Serverless Event-Driven

`;

  if (report.architectures.serverless) {
    const arch = report.architectures.serverless;
    md += `### Architecture Diagram

\`\`\`mermaid
${arch.diagram}
\`\`\`

### Components
${arch.components.map(c => `- ${c}`).join('\n') || '- AWS Lambda, API Gateway, DynamoDB, EventBridge'}

### Pros
${arch.pros.map(p => `✅ ${p}`).join('\n') || '✅ Auto-scaling\n✅ Pay-per-use\n✅ Low operational overhead'}

### Cons
${arch.cons.map(c => `❌ ${c}`).join('\n') || '❌ Cold starts\n❌ Vendor lock-in\n❌ Complex debugging'}

### Estimates
- **Cost:** ${arch.costEstimate}
- **Team Size:** ${arch.teamSize}

`;
  } else {
    md += `*Diagram not generated*\n\n`;
  }

  md += `---

## 3. Architecture Option B: Microservices on Kubernetes

`;

  if (report.architectures.microservices) {
    const arch = report.architectures.microservices;
    md += `### Architecture Diagram

\`\`\`mermaid
${arch.diagram}
\`\`\`

### Components
${arch.components.map(c => `- ${c}`).join('\n') || '- Kubernetes, Kafka, PostgreSQL, Redis'}

### Pros
${arch.pros.map(p => `✅ ${p}`).join('\n') || '✅ Technology flexibility\n✅ Independent scaling\n✅ Easier testing'}

### Cons
${arch.cons.map(c => `❌ ${c}`).join('\n') || '❌ Higher complexity\n❌ Requires DevOps expertise\n❌ Higher initial cost'}

### Estimates
- **Cost:** ${arch.costEstimate}
- **Team Size:** ${arch.teamSize}

`;
  } else {
    md += `*Diagram not generated*\n\n`;
  }

  md += `---

## 4. Comparison & Recommendation

`;

  if (report.comparison) {
    md += `### Recommendation
**${report.comparison.recommendation}**

### Reasoning
${report.comparison.reasoning}

`;
  } else {
    md += `*Comparison not available - please run the full workflow*\n\n`;
  }

  md += `---

*Report generated by AI-First Architecture Advisor*
`;

  return md;
}

/**
 * Generate HTML report with Mermaid rendering
 */
function generateHTML(report: ArchitectureReport): string {
  const serverlessDiagram = report.architectures.serverless?.diagram || '';
  const microservicesDiagram = report.architectures.microservices?.diagram || '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${report.title}</title>
  <script src="https://cdn.jsdelivr.net/npm/mermaid/dist/mermaid.min.js"></script>
  <style>
    :root {
      --primary: #3b82f6;
      --success: #22c55e;
      --warning: #f59e0b;
      --danger: #ef4444;
      --bg: #f8fafc;
      --card: #ffffff;
      --text: #1e293b;
      --muted: #64748b;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { 
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.6;
      padding: 2rem;
    }
    .container { max-width: 1200px; margin: 0 auto; }
    .header {
      background: linear-gradient(135deg, var(--primary), #8b5cf6);
      color: white;
      padding: 2rem;
      border-radius: 1rem;
      margin-bottom: 2rem;
      text-align: center;
    }
    .header h1 { font-size: 2rem; margin-bottom: 0.5rem; }
    .header .timestamp { opacity: 0.8; font-size: 0.9rem; }
    .requirement-box {
      background: var(--card);
      border-left: 4px solid var(--primary);
      padding: 1.5rem;
      border-radius: 0.5rem;
      margin-bottom: 2rem;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
    }
    .requirement-box h3 { color: var(--primary); margin-bottom: 0.5rem; }
    .section {
      background: var(--card);
      border-radius: 1rem;
      padding: 2rem;
      margin-bottom: 2rem;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
    }
    .section h2 {
      color: var(--primary);
      border-bottom: 2px solid var(--primary);
      padding-bottom: 0.5rem;
      margin-bottom: 1.5rem;
    }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1.5rem; }
    .card {
      background: var(--bg);
      border-radius: 0.75rem;
      padding: 1.5rem;
    }
    .card h3 { color: var(--text); margin-bottom: 1rem; font-size: 1.1rem; }
    .diagram-container {
      background: white;
      border-radius: 0.75rem;
      padding: 1.5rem;
      margin: 1.5rem 0;
      overflow-x: auto;
    }
    .mermaid { text-align: center; }
    .pros-cons { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-top: 1rem; }
    .pros li { color: var(--success); }
    .cons li { color: var(--danger); }
    ul { list-style: none; padding-left: 0; }
    li { padding: 0.25rem 0; }
    li::before { margin-right: 0.5rem; }
    .pros li::before { content: "✅"; }
    .cons li::before { content: "❌"; }
    .recommendation {
      background: linear-gradient(135deg, #ecfdf5, #d1fae5);
      border: 2px solid var(--success);
      border-radius: 1rem;
      padding: 2rem;
      margin-top: 1rem;
    }
    .recommendation h3 { color: var(--success); }
    table { width: 100%; border-collapse: collapse; margin: 1rem 0; }
    th, td { padding: 0.75rem; text-align: left; border-bottom: 1px solid #e2e8f0; }
    th { background: var(--bg); font-weight: 600; }
    .download-btn {
      background: var(--primary);
      color: white;
      border: none;
      padding: 0.75rem 1.5rem;
      border-radius: 0.5rem;
      cursor: pointer;
      font-size: 1rem;
      margin: 0.5rem;
      transition: background 0.2s;
    }
    .download-btn:hover { background: #2563eb; }
    .actions { text-align: center; margin: 2rem 0; }
    @media print {
      .actions { display: none; }
      body { padding: 0; }
      .section { box-shadow: none; border: 1px solid #e2e8f0; }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🏗️ ${report.title}</h1>
      <p class="timestamp">Generated: ${new Date(report.timestamp).toLocaleString()}</p>
    </div>

    <div class="requirement-box">
      <h3>📋 Original Requirement</h3>
      <p>${report.requirement}</p>
    </div>

    <div class="actions">
      <button class="download-btn" onclick="downloadMarkdown()">📄 Download Markdown</button>
      <button class="download-btn" onclick="downloadHTML()">🌐 Download HTML</button>
      <button class="download-btn" onclick="window.print()">🖨️ Print Report</button>
    </div>

    <div class="section">
      <h2>📊 1. Requirement Analysis</h2>
      <table>
        <tr><th>Aspect</th><th>Details</th></tr>
        <tr><td>Domain</td><td>${report.analysis.domain}</td></tr>
        <tr><td>User Scale</td><td>${report.analysis.userScale}</td></tr>
        <tr><td>Core Features</td><td>${report.analysis.coreFeatures.join(', ') || 'N/A'}</td></tr>
        <tr><td>Data Requirements</td><td>${report.analysis.dataRequirements.join(', ') || 'N/A'}</td></tr>
      </table>
      
      <div class="card">
        <h3>🎯 Recommended Patterns</h3>
        <ul>
          ${report.analysis.recommendedPatterns.map(p => `<li>• ${p}</li>`).join('') || '<li>• Standard patterns apply</li>'}
        </ul>
      </div>
    </div>

    <div class="section">
      <h2>☁️ 2. Architecture Option A: Serverless Event-Driven</h2>
      ${serverlessDiagram ? `
      <div class="diagram-container">
        <div class="mermaid">
${serverlessDiagram}
        </div>
      </div>
      <div class="grid">
        <div class="card">
          <h3>Components</h3>
          <ul>${(report.architectures.serverless?.components || ['AWS Lambda', 'API Gateway', 'DynamoDB', 'EventBridge']).map(c => `<li>• ${c}</li>`).join('')}</ul>
        </div>
        <div class="card">
          <h3>Estimates</h3>
          <p><strong>Cost:</strong> ${report.architectures.serverless?.costEstimate || '$500-2,000/month'}</p>
          <p><strong>Team:</strong> ${report.architectures.serverless?.teamSize || '3-4 developers'}</p>
        </div>
      </div>
      <div class="pros-cons">
        <div class="card">
          <h3>Pros</h3>
          <ul class="pros">${(report.architectures.serverless?.pros || ['Auto-scaling', 'Pay-per-use', 'Low operational overhead']).map(p => `<li>${p}</li>`).join('')}</ul>
        </div>
        <div class="card">
          <h3>Cons</h3>
          <ul class="cons">${(report.architectures.serverless?.cons || ['Cold starts', 'Vendor lock-in', 'Complex debugging']).map(c => `<li>${c}</li>`).join('')}</ul>
        </div>
      </div>
      ` : '<p>Diagram not generated - run full workflow</p>'}
    </div>

    <div class="section">
      <h2>🐳 3. Architecture Option B: Microservices on Kubernetes</h2>
      ${microservicesDiagram ? `
      <div class="diagram-container">
        <div class="mermaid">
${microservicesDiagram}
        </div>
      </div>
      <div class="grid">
        <div class="card">
          <h3>Components</h3>
          <ul>${(report.architectures.microservices?.components || ['Kubernetes', 'Kafka', 'PostgreSQL', 'Redis']).map(c => `<li>• ${c}</li>`).join('')}</ul>
        </div>
        <div class="card">
          <h3>Estimates</h3>
          <p><strong>Cost:</strong> ${report.architectures.microservices?.costEstimate || '$2,000-5,000/month'}</p>
          <p><strong>Team:</strong> ${report.architectures.microservices?.teamSize || '5-7 developers'}</p>
        </div>
      </div>
      <div class="pros-cons">
        <div class="card">
          <h3>Pros</h3>
          <ul class="pros">${(report.architectures.microservices?.pros || ['Technology flexibility', 'Independent scaling', 'Easier testing']).map(p => `<li>${p}</li>`).join('')}</ul>
        </div>
        <div class="card">
          <h3>Cons</h3>
          <ul class="cons">${(report.architectures.microservices?.cons || ['Higher complexity', 'Requires DevOps expertise', 'Higher initial cost']).map(c => `<li>${c}</li>`).join('')}</ul>
        </div>
      </div>
      ` : '<p>Diagram not generated - run full workflow</p>'}
    </div>

    <div class="section">
      <h2>⚖️ 4. Comparison & Recommendation</h2>
      ${report.comparison ? `
      <div class="recommendation">
        <h3>🎯 Recommendation</h3>
        <p><strong>${report.comparison.recommendation}</strong></p>
        <p style="margin-top: 1rem;">${report.comparison.reasoning}</p>
      </div>
      ` : '<p>Run full workflow to get comparison</p>'}
    </div>

    <footer style="text-align: center; color: var(--muted); padding: 2rem;">
      <p>Report generated by <strong>AI-First Architecture Advisor</strong></p>
    </footer>
  </div>

  <script>
    mermaid.initialize({ startOnLoad: true, theme: 'default' });

    const markdownContent = ${JSON.stringify(report.markdown)};
    
    function downloadMarkdown() {
      const blob = new Blob([markdownContent], { type: 'text/markdown' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'architecture-report.md';
      a.click();
      URL.revokeObjectURL(url);
    }

    function downloadHTML() {
      const blob = new Blob([document.documentElement.outerHTML], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'architecture-report.html';
      a.click();
      URL.revokeObjectURL(url);
    }
  </script>
</body>
</html>`;
}

/**
 * Quick summary generator for agent responses
 */
export function generateQuickSummary(toolResults: ToolResult[]): string {
  let summary = '## Architecture Analysis Complete\n\n';
  
  for (const tr of toolResults) {
    if (tr.toolName === 'architectureAnalysisTool') {
      const parsed = tr.result?.parsedRequirement || {};
      summary += `### 📊 Requirement Analysis\n`;
      summary += `- **Domain:** ${parsed.domain || 'N/A'}\n`;
      summary += `- **Scale:** ${parsed.userScale || 'N/A'}\n`;
      summary += `- **Features:** ${(parsed.coreFeatures || []).join(', ') || 'N/A'}\n`;
      summary += `- **Patterns:** ${(tr.result?.recommendedPatterns || []).slice(0, 3).join(', ')}\n\n`;
    }
    
    if (tr.toolName === 'mermaidDiagramTool') {
      const archType = tr.input?.architectureType || 'Architecture';
      summary += `### 🏗️ ${archType}\n`;
      summary += `\`\`\`mermaid\n${tr.result?.diagram || 'Diagram not available'}\n\`\`\`\n\n`;
    }
    
    if (tr.toolName === 'architectureComparisonTool') {
      summary += `### ⚖️ Recommendation\n`;
      summary += `**${tr.result?.recommendation || 'See detailed analysis'}**\n\n`;
      summary += `${tr.result?.reasoning || ''}\n\n`;
    }
  }
  
  return summary;
}
