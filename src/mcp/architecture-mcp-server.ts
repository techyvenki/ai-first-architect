import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';

// Create the MCP server
const server = new McpServer({
  name: 'architecture-advisor-mcp',
  version: '1.0.0',
});

// Tool: Analyze Requirements
server.tool(
  'analyze_requirements',
  'Analyzes functional requirements to extract architectural considerations, scalability needs, and technical constraints',
  {
    requirement: z.string().describe('The functional requirement to analyze'),
    expectedUsers: z.number().optional().describe('Expected number of users'),
    scalabilityNeeds: z.enum(['low', 'medium', 'high', 'extreme']).optional(),
    budgetConstraint: z.enum(['startup', 'growth', 'enterprise']).optional(),
  },
  async ({ requirement, expectedUsers, scalabilityNeeds, budgetConstraint }) => {
    const analysis = analyzeRequirement(requirement, expectedUsers, scalabilityNeeds, budgetConstraint);
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(analysis, null, 2),
        },
      ],
    };
  }
);

// Tool: Generate Mermaid Diagram
server.tool(
  'generate_architecture_diagram',
  'Generates Mermaid.js diagram code for architectural visualizations',
  {
    architectureType: z.enum([
      'serverless-event-driven',
      'microservices-kubernetes',
      'monolith-modular',
      'hybrid-cloud',
      'edge-computing',
    ]).describe('The type of architecture to generate a diagram for'),
    domain: z.string().describe('The application domain (e.g., ride-sharing, e-commerce)'),
    showDataFlow: z.boolean().optional().default(true),
  },
  async ({ architectureType, domain, showDataFlow }) => {
    const diagram = generateDiagram(architectureType, domain);
    return {
      content: [
        {
          type: 'text',
          text: `## ${diagram.title}\n\n${diagram.description}\n\n\`\`\`mermaid\n${diagram.code}\n\`\`\``,
        },
      ],
    };
  }
);

// Tool: Compare Architectures
server.tool(
  'compare_architectures',
  'Compares two architectural approaches with detailed trade-offs and recommendations',
  {
    architecture1: z.enum([
      'serverless-event-driven',
      'microservices-kubernetes',
      'monolith-modular',
      'hybrid-cloud',
      'edge-computing',
    ]).describe('First architecture to compare'),
    architecture2: z.enum([
      'serverless-event-driven',
      'microservices-kubernetes',
      'monolith-modular',
      'hybrid-cloud',
      'edge-computing',
    ]).describe('Second architecture to compare'),
    userScale: z.string().describe('Expected user scale'),
    domain: z.string().describe('Application domain'),
  },
  async ({ architecture1, architecture2, userScale, domain }) => {
    const comparison = compareArchitectures(architecture1, architecture2, userScale, domain);
    return {
      content: [
        {
          type: 'text',
          text: comparison,
        },
      ],
    };
  }
);

// Tool: Get Architecture Recommendations
server.tool(
  'get_architecture_recommendations',
  'Provides architecture recommendations based on requirements',
  {
    requirement: z.string().describe('The functional requirement'),
    priorities: z.array(z.enum([
      'cost',
      'scalability',
      'time-to-market',
      'team-expertise',
      'compliance',
      'performance',
    ])).optional().describe('Priority factors'),
  },
  async ({ requirement, priorities = ['scalability', 'cost'] }) => {
    const recommendations = getRecommendations(requirement, priorities);
    return {
      content: [
        {
          type: 'text',
          text: recommendations,
        },
      ],
    };
  }
);

// Resource: Architecture Patterns Reference
server.resource(
  'architecture-patterns',
  'architecture://patterns/reference',
  async () => {
    return {
      contents: [
        {
          uri: 'architecture://patterns/reference',
          mimeType: 'text/markdown',
          text: `# Architecture Patterns Reference

## Serverless Event-Driven
Best for: Startups, variable workloads, event-driven processing
Technologies: AWS Lambda, Azure Functions, EventBridge, SQS

## Microservices on Kubernetes
Best for: Large teams, complex domains, multi-cloud strategy
Technologies: Kubernetes, Istio, Kafka, PostgreSQL, MongoDB

## Modular Monolith
Best for: Early-stage products, small teams, fast MVP
Technologies: Rails, Django, Spring Boot, PostgreSQL

## Hybrid Cloud
Best for: Regulated industries, legacy modernization
Technologies: VPN, Direct Connect, API Management

## Edge Computing
Best for: IoT, real-time gaming, low-latency requirements
Technologies: CloudFront, Lambda@Edge, IoT Core
`,
        },
      ],
    };
  }
);

// Resource: Trade-off Matrix Template
server.resource(
  'tradeoff-matrix',
  'architecture://templates/tradeoff-matrix',
  async () => {
    return {
      contents: [
        {
          uri: 'architecture://templates/tradeoff-matrix',
          mimeType: 'text/markdown',
          text: `# Architecture Trade-off Matrix

| Dimension | Serverless | Microservices | Monolith | Hybrid | Edge |
|-----------|-----------|---------------|----------|--------|------|
| Scalability | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ |
| Cost (Low Scale) | ⭐⭐⭐⭐⭐ | ⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐ | ⭐⭐⭐ |
| Cost (High Scale) | ⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐ |
| Time to MVP | ⭐⭐⭐⭐⭐ | ⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐ | ⭐⭐⭐ |
| Operational Complexity | ⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ |
| Vendor Lock-in | ⭐⭐⭐⭐ | ⭐⭐ | ⭐ | ⭐⭐ | ⭐⭐⭐ |
| Team Size Needed | ⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ |
`,
        },
      ],
    };
  }
);

// Prompt: Architecture Design Prompt
server.prompt(
  'design-architecture',
  'Generate a comprehensive architecture design based on requirements',
  [
    {
      name: 'requirement',
      description: 'The functional requirement to design for',
      required: true,
    },
    {
      name: 'expectedUsers',
      description: 'Expected number of daily users',
      required: false,
    },
    {
      name: 'budget',
      description: 'Budget level (startup, growth, enterprise)',
      required: false,
    },
  ],
  async ({ requirement, expectedUsers, budget }) => {
    return {
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `Design a system architecture for the following requirement:

**Requirement:** ${requirement}
${expectedUsers ? `**Expected Users:** ${expectedUsers}` : ''}
${budget ? `**Budget Level:** ${budget}` : ''}

Please provide:
1. Analysis of the requirement (domain, features, scale considerations)
2. Two distinct architectural approaches with Mermaid diagrams
3. Trade-off comparison between the two approaches
4. Your recommendation with justification`,
          },
        },
      ],
    };
  }
);

// Helper Functions
function analyzeRequirement(
  requirement: string,
  expectedUsers?: number,
  scalabilityNeeds?: string,
  budgetConstraint?: string
) {
  const lowerReq = requirement.toLowerCase();
  
  // Domain detection
  const domainKeywords: Record<string, string[]> = {
    'ride-sharing': ['ride', 'taxi', 'driver', 'passenger', 'uber'],
    'e-commerce': ['shop', 'store', 'cart', 'checkout', 'product'],
    'social-media': ['social', 'post', 'feed', 'follow', 'like'],
    'fintech': ['payment', 'banking', 'transaction', 'money'],
    'healthcare': ['health', 'medical', 'patient', 'doctor'],
    'messaging': ['chat', 'message', 'notification'],
  };

  let detectedDomain = 'general-application';
  for (const [domain, keywords] of Object.entries(domainKeywords)) {
    if (keywords.some(kw => lowerReq.includes(kw))) {
      detectedDomain = domain;
      break;
    }
  }

  // Scale analysis
  let userScale = 'medium (1K-10K users)';
  if (expectedUsers) {
    if (expectedUsers < 1000) userScale = 'small (< 1K users)';
    else if (expectedUsers < 10000) userScale = 'medium (1K-10K users)';
    else if (expectedUsers < 100000) userScale = 'large (10K-100K users)';
    else if (expectedUsers < 1000000) userScale = 'very-large (100K-1M users)';
    else userScale = 'massive (> 1M users)';
  } else {
    // Extract from text
    const scaleMatch = lowerReq.match(/(\d+)k\s*(daily\s*)?(user|customer)/i);
    if (scaleMatch) {
      const count = parseInt(scaleMatch[1]) * 1000;
      if (count >= 100000) userScale = 'large (10K-100K users)';
    }
  }

  // Recommended architectures based on scale and budget
  let recommendedArchitectures: string[];
  if (userScale.includes('small') || budgetConstraint === 'startup') {
    recommendedArchitectures = ['serverless-event-driven', 'monolith-modular'];
  } else if (userScale.includes('massive') || budgetConstraint === 'enterprise') {
    recommendedArchitectures = ['microservices-kubernetes', 'hybrid-cloud'];
  } else {
    recommendedArchitectures = ['serverless-event-driven', 'microservices-kubernetes'];
  }

  return {
    domain: detectedDomain,
    userScale,
    recommendedArchitectures,
    considerations: {
      realTime: lowerReq.includes('real-time') || lowerReq.includes('live'),
      geospatial: lowerReq.includes('location') || lowerReq.includes('gps') || lowerReq.includes('map'),
      payments: lowerReq.includes('payment') || lowerReq.includes('checkout'),
      compliance: detectedDomain === 'fintech' ? ['PCI-DSS'] : detectedDomain === 'healthcare' ? ['HIPAA'] : [],
    },
  };
}

function generateDiagram(architectureType: string, domain: string) {
  const diagrams: Record<string, { title: string; description: string; code: string }> = {
    'serverless-event-driven': {
      title: 'Serverless Event-Driven Architecture',
      description: `A fully serverless architecture for ${domain} using AWS Lambda and EventBridge.`,
      code: `graph TB
    subgraph "Client Layer"
        MA[📱 Mobile App]
        WA[🌐 Web App]
    end

    subgraph "API Gateway"
        APIG[🚪 API Gateway]
        AUTH[⚡ Auth Lambda]
    end

    subgraph "Event Bus"
        EB[📨 EventBridge]
        SQS[📬 SQS]
    end

    subgraph "Serverless Compute"
        CORE[⚡ Core Lambda]
        PROCESS[⚡ Process Lambda]
        NOTIFY[⚡ Notify Lambda]
    end

    subgraph "Data Layer"
        DDB[(🗄️ DynamoDB)]
        S3[(📦 S3)]
        CACHE[(⚡ ElastiCache)]
    end

    MA --> APIG
    WA --> APIG
    APIG --> AUTH
    AUTH --> CORE
    CORE --> EB
    EB --> SQS
    SQS --> PROCESS
    SQS --> NOTIFY
    CORE --> DDB
    CORE --> CACHE
    PROCESS --> S3`,
    },
    'microservices-kubernetes': {
      title: 'Microservices on Kubernetes',
      description: `A containerized microservices architecture for ${domain} on Kubernetes.`,
      code: `graph TB
    subgraph "Ingress"
        LB[⚖️ Load Balancer]
        ING[🚪 Ingress Controller]
    end

    subgraph "API Layer"
        GW[🚀 API Gateway]
        AUTH[🔐 Auth Service]
    end

    subgraph "Core Services"
        US[👤 User Service]
        CS[⚙️ Core Service]
        PS[💳 Payment Service]
        NS[🔔 Notification Service]
    end

    subgraph "Message Queue"
        KAFKA[📨 Kafka]
    end

    subgraph "Data Stores"
        PG[(🐘 PostgreSQL)]
        MG[(🍃 MongoDB)]
        RD[(⚡ Redis)]
    end

    LB --> ING
    ING --> GW
    GW --> AUTH
    AUTH --> US
    GW --> CS
    GW --> PS
    
    CS --> KAFKA
    KAFKA --> NS
    
    US --> PG
    CS --> MG
    PS --> PG
    CS --> RD`,
    },
    'monolith-modular': {
      title: 'Modular Monolith',
      description: `A well-structured monolithic application for ${domain}.`,
      code: `graph TB
    subgraph "Load Balancer"
        LB[⚖️ Nginx]
    end

    subgraph "Application"
        subgraph "API Layer"
            REST[🌐 REST API]
            WS[🔄 WebSocket]
        end

        subgraph "Modules"
            AUTH[🔐 Auth Module]
            USER[👤 User Module]
            CORE[⚙️ Core Module]
            PAY[💳 Payment Module]
        end

        subgraph "Shared"
            EVT[📨 Event Bus]
            CACHE[⚡ Cache]
        end
    end

    subgraph "Data"
        PG[(🐘 PostgreSQL)]
        RD[(⚡ Redis)]
    end

    LB --> REST
    LB --> WS
    REST --> AUTH
    AUTH --> USER
    AUTH --> CORE
    CORE --> PAY
    USER --> EVT
    CORE --> EVT
    CORE --> CACHE
    AUTH --> PG
    USER --> PG
    CORE --> PG
    CACHE --> RD`,
    },
    'hybrid-cloud': {
      title: 'Hybrid Cloud Architecture',
      description: `A hybrid architecture for ${domain} spanning cloud and on-premises.`,
      code: `graph TB
    subgraph "Public Cloud"
        CF[☁️ CDN]
        EKS[☸️ Kubernetes]
        RDS[(🐘 RDS)]
        S3[(📦 S3)]
    end

    subgraph "On-Premises"
        ERP[🏢 Legacy ERP]
        PII[(🔒 PII Data)]
    end

    subgraph "Integration"
        VPN[🔐 VPN]
        MQ[📨 Message Queue]
    end

    CF --> EKS
    EKS --> RDS
    EKS --> S3
    EKS --> VPN
    VPN --> ERP
    VPN --> PII
    MQ --> ERP`,
    },
    'edge-computing': {
      title: 'Edge Computing Architecture',
      description: `An edge computing architecture for ${domain} with distributed processing.`,
      code: `graph TB
    subgraph "Edge Devices"
        D1[📱 Mobile]
        D2[📷 IoT Sensors]
    end

    subgraph "Edge Nodes"
        E1[🖥️ Edge Server 1]
        E2[🖥️ Edge Server 2]
    end

    subgraph "Central Cloud"
        LB[⚖️ Global LB]
        K8S[☸️ Kubernetes]
        ML[🧠 ML Training]
        DL[(🗄️ Data Lake)]
    end

    D1 --> E1
    D2 --> E2
    E1 --> LB
    E2 --> LB
    LB --> K8S
    K8S --> ML
    K8S --> DL`,
    },
  };

  return diagrams[architectureType] || diagrams['serverless-event-driven'];
}

function compareArchitectures(arch1: string, arch2: string, userScale: string, domain: string) {
  const names: Record<string, string> = {
    'serverless-event-driven': 'Serverless Event-Driven',
    'microservices-kubernetes': 'Microservices on Kubernetes',
    'monolith-modular': 'Modular Monolith',
    'hybrid-cloud': 'Hybrid Cloud',
    'edge-computing': 'Edge Computing',
  };

  const scores: Record<string, Record<string, number>> = {
    'serverless-event-driven': { scalability: 9, cost: 8, complexity: 3, ttm: 9 },
    'microservices-kubernetes': { scalability: 9, cost: 5, complexity: 8, ttm: 5 },
    'monolith-modular': { scalability: 5, cost: 9, complexity: 2, ttm: 9 },
    'hybrid-cloud': { scalability: 7, cost: 6, complexity: 9, ttm: 4 },
    'edge-computing': { scalability: 7, cost: 5, complexity: 9, ttm: 4 },
  };

  const s1 = scores[arch1];
  const s2 = scores[arch2];

  return `# Architecture Comparison: ${names[arch1]} vs ${names[arch2]}

## For: ${domain} at ${userScale}

### Trade-off Matrix

| Dimension | ${names[arch1]} | ${names[arch2]} |
|-----------|----------------|----------------|
| Scalability | ${'⭐'.repeat(Math.ceil(s1.scalability/2))} (${s1.scalability}/10) | ${'⭐'.repeat(Math.ceil(s2.scalability/2))} (${s2.scalability}/10) |
| Cost Efficiency | ${'⭐'.repeat(Math.ceil(s1.cost/2))} (${s1.cost}/10) | ${'⭐'.repeat(Math.ceil(s2.cost/2))} (${s2.cost}/10) |
| Operational Complexity | ${'⭐'.repeat(Math.ceil(s1.complexity/2))} (${s1.complexity}/10) | ${'⭐'.repeat(Math.ceil(s2.complexity/2))} (${s2.complexity}/10) |
| Time to Market | ${'⭐'.repeat(Math.ceil(s1.ttm/2))} (${s1.ttm}/10) | ${'⭐'.repeat(Math.ceil(s2.ttm/2))} (${s2.ttm}/10) |

### Recommendation

${userScale.includes('large') || userScale.includes('massive') 
  ? `For ${userScale}, **${names['microservices-kubernetes']}** is recommended for better control and scalability.`
  : `For ${userScale}, **${names['serverless-event-driven']}** is recommended for cost efficiency and faster development.`}
`;
}

function getRecommendations(requirement: string, priorities: string[]) {
  const analysis = analyzeRequirement(requirement);
  
  let recommendation = analysis.recommendedArchitectures[0];
  
  if (priorities.includes('cost')) {
    recommendation = 'serverless-event-driven';
  } else if (priorities.includes('scalability') && analysis.userScale.includes('large')) {
    recommendation = 'microservices-kubernetes';
  } else if (priorities.includes('time-to-market')) {
    recommendation = analysis.userScale.includes('small') ? 'monolith-modular' : 'serverless-event-driven';
  }

  const names: Record<string, string> = {
    'serverless-event-driven': 'Serverless Event-Driven',
    'microservices-kubernetes': 'Microservices on Kubernetes',
    'monolith-modular': 'Modular Monolith',
    'hybrid-cloud': 'Hybrid Cloud',
    'edge-computing': 'Edge Computing',
  };

  return `# Architecture Recommendations

## Requirement Analysis
- **Domain:** ${analysis.domain}
- **User Scale:** ${analysis.userScale}
- **Priorities:** ${priorities.join(', ')}

## Primary Recommendation: ${names[recommendation]}

### Why this architecture?
${getRecommendationReasoning(recommendation, priorities, analysis.userScale)}

## Alternative Option: ${names[analysis.recommendedArchitectures[1]]}

Consider this if your priorities change or as a migration target.

## Next Steps
1. Review the detailed comparison using \`compare_architectures\`
2. Generate architecture diagrams using \`generate_architecture_diagram\`
3. Discuss with your team and stakeholders
`;
}

function getRecommendationReasoning(arch: string, priorities: string[], scale: string): string {
  const reasonings: Record<string, string> = {
    'serverless-event-driven': 'Optimal for cost efficiency with pay-per-use pricing. Scales automatically and requires minimal operational overhead. Best for rapid development and variable workloads.',
    'microservices-kubernetes': 'Provides fine-grained control over scaling and deployments. Excellent for large teams working on complex domains. Vendor-agnostic and portable across cloud providers.',
    'monolith-modular': 'Fastest path to MVP with lowest operational complexity. Perfect for small teams that need to move quickly. Can evolve into microservices as the product matures.',
    'hybrid-cloud': 'Enables compliance with data residency requirements while leveraging cloud scalability. Good for gradual migration of legacy systems.',
    'edge-computing': 'Minimizes latency for real-time applications. Reduces bandwidth costs by processing data at the edge. Essential for IoT and gaming workloads.',
  };

  return reasonings[arch] || 'This architecture best matches your stated priorities and scale requirements.';
}

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Architecture Advisor MCP Server running on stdio');
}

main().catch(console.error);
