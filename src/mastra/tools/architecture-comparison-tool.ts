import { createTool } from '@mastra/core/tools';
import { z } from 'zod';

const comparisonInputSchema = z.object({
  architecture1: z.enum([
    'serverless-event-driven',
    'microservices-kubernetes',
    'monolith-modular',
    'hybrid-cloud',
    'edge-computing'
  ]).describe('First architecture to compare'),
  architecture2: z.enum([
    'serverless-event-driven',
    'microservices-kubernetes',
    'monolith-modular',
    'hybrid-cloud',
    'edge-computing'
  ]).describe('Second architecture to compare'),
  userScale: z.string().describe('Expected user scale'),
  domain: z.string().describe('Application domain'),
  priorities: z.array(z.enum([
    'cost',
    'scalability',
    'time-to-market',
    'team-expertise',
    'compliance',
    'performance',
    'flexibility'
  ])).optional().describe('Priority factors for the decision'),
});

const tradeOffSchema = z.object({
  category: z.string(),
  architecture1Score: z.number().min(1).max(10),
  architecture2Score: z.number().min(1).max(10),
  architecture1Details: z.string(),
  architecture2Details: z.string(),
});

const comparisonOutputSchema = z.object({
  architecture1: z.object({
    name: z.string(),
    summary: z.string(),
    pros: z.array(z.string()),
    cons: z.array(z.string()),
    bestFor: z.array(z.string()),
    estimatedCost: z.string(),
    teamRequirements: z.string(),
    timeToMvp: z.string(),
  }),
  architecture2: z.object({
    name: z.string(),
    summary: z.string(),
    pros: z.array(z.string()),
    cons: z.array(z.string()),
    bestFor: z.array(z.string()),
    estimatedCost: z.string(),
    teamRequirements: z.string(),
    timeToMvp: z.string(),
  }),
  tradeOffs: z.array(tradeOffSchema),
  recommendation: z.object({
    preferred: z.string(),
    reasoning: z.string(),
    migrationPath: z.string(),
  }),
  comparisonMatrix: z.string(),
});

export const architectureComparisonTool = createTool({
  id: 'architectureComparisonTool',
  description: 'STEP 3: Compares two architectures. Input: architecture1 (enum), architecture2 (enum), userScale (string), domain (string). Use AFTER generating diagrams.',
  inputSchema: comparisonInputSchema,
  outputSchema: comparisonOutputSchema,
  execute: async ({ architecture1, architecture2, userScale, domain, priorities }) => {
    return compareArchitectures(architecture1, architecture2, userScale, domain, priorities || ['scalability', 'cost']);
  },
});

function compareArchitectures(
  arch1: string,
  arch2: string,
  userScale: string,
  domain: string,
  priorities: string[]
) {
  const arch1Details = getArchitectureDetails(arch1, userScale, domain);
  const arch2Details = getArchitectureDetails(arch2, userScale, domain);
  const tradeOffs = calculateTradeOffs(arch1, arch2, userScale, domain);
  const recommendation = generateRecommendation(arch1, arch2, tradeOffs, priorities, userScale);
  const comparisonMatrix = generateComparisonMatrix(arch1Details, arch2Details, tradeOffs);

  return {
    architecture1: arch1Details,
    architecture2: arch2Details,
    tradeOffs,
    recommendation,
    comparisonMatrix,
  };
}

function getArchitectureDetails(architecture: string, userScale: string, domain: string) {
  const architectures: Record<string, {
    name: string;
    summary: string;
    pros: string[];
    cons: string[];
    bestFor: string[];
    baseCost: string;
    teamSize: string;
    mvpTime: string;
  }> = {
    'serverless-event-driven': {
      name: 'Serverless Event-Driven',
      summary: 'A fully managed, event-driven architecture using cloud functions (AWS Lambda, Azure Functions, GCP Cloud Functions) connected via event buses. Services are stateless and scale automatically based on demand.',
      pros: [
        'Zero infrastructure management',
        'Automatic scaling to zero and to peak',
        'Pay-per-execution pricing model',
        'Built-in high availability',
        'Rapid development and deployment',
        'Native cloud integration',
        'Reduced operational overhead',
      ],
      cons: [
        'Cold start latency issues',
        'Vendor lock-in concerns',
        'Complex debugging and monitoring',
        'Execution time limits (15 min max)',
        'Stateless nature requires external state management',
        'Cost unpredictability at scale',
        'Limited local development experience',
      ],
      bestFor: [
        'Startups needing rapid MVP',
        'Variable/unpredictable workloads',
        'Event-driven processing',
        'Cost-sensitive projects',
        'Small to medium teams',
      ],
      baseCost: '$500-2,000/month at 10K users, scales with usage',
      teamSize: '2-5 developers',
      mvpTime: '2-4 weeks',
    },
    'microservices-kubernetes': {
      name: 'Microservices on Kubernetes',
      summary: 'A containerized microservices architecture deployed on Kubernetes with service mesh for traffic management. Each service is independently deployable and scalable with its own data store.',
      pros: [
        'Technology flexibility per service',
        'Independent scaling and deployment',
        'Fault isolation between services',
        'Better for large teams',
        'Vendor-agnostic and portable',
        'Fine-grained resource control',
        'Mature ecosystem and tooling',
      ],
      cons: [
        'High operational complexity',
        'Significant DevOps expertise required',
        'Network latency between services',
        'Data consistency challenges',
        'Higher base infrastructure cost',
        'Complex testing and debugging',
        'Service mesh overhead',
      ],
      bestFor: [
        'Large engineering teams',
        'Complex business domains',
        'Multi-cloud strategy',
        'High compliance requirements',
        'Enterprise applications',
      ],
      baseCost: '$3,000-10,000/month minimum for K8s cluster',
      teamSize: '8-15 developers + DevOps',
      mvpTime: '2-4 months',
    },
    'monolith-modular': {
      name: 'Modular Monolith',
      summary: 'A single deployable application with clear internal module boundaries. Modules communicate via in-process calls and share a database, but maintain strict interface boundaries.',
      pros: [
        'Simple deployment and operations',
        'Easy debugging and tracing',
        'Strong data consistency (ACID)',
        'Lower infrastructure cost',
        'Faster initial development',
        'Single codebase to manage',
        'Easy refactoring',
      ],
      cons: [
        'Scaling limitations (scale entire app)',
        'Technology stack constraints',
        'Risk of tight coupling over time',
        'Deployment requires full restart',
        'Single point of failure',
        'Limited team autonomy',
        'Harder to scale team',
      ],
      bestFor: [
        'Early-stage startups',
        'Small to medium teams',
        'Simple to moderate complexity',
        'Fast time-to-market priority',
        'Clear bounded context',
      ],
      baseCost: '$200-1,000/month for hosting',
      teamSize: '2-6 developers',
      mvpTime: '1-3 weeks',
    },
    'hybrid-cloud': {
      name: 'Hybrid Cloud',
      summary: 'A distributed architecture spanning public cloud and on-premises infrastructure, connected via secure networking. Enables gradual cloud migration while maintaining data sovereignty.',
      pros: [
        'Data sovereignty compliance',
        'Gradual migration path',
        'Leverage existing infrastructure',
        'Best-of-breed services',
        'Geographic data residency',
        'Cost optimization for predictable workloads',
        'Reduced vendor lock-in',
      ],
      cons: [
        'Complex networking setup',
        'Data synchronization challenges',
        'Higher operational complexity',
        'Security across boundaries',
        'Latency between environments',
        'Multiple skill sets required',
        'Complex disaster recovery',
      ],
      bestFor: [
        'Regulated industries (finance, healthcare)',
        'Legacy modernization',
        'Data residency requirements',
        'Large enterprises',
        'Existing on-premises investment',
      ],
      baseCost: '$10,000-50,000/month (varies significantly)',
      teamSize: '10-20 developers + infrastructure team',
      mvpTime: '3-6 months',
    },
    'edge-computing': {
      name: 'Edge Computing',
      summary: 'A distributed architecture with compute nodes at network edge locations. Processing happens close to data sources for low latency, with selective data synchronization to central cloud.',
      pros: [
        'Ultra-low latency (<10ms)',
        'Reduced bandwidth costs',
        'Works with intermittent connectivity',
        'Real-time decision making',
        'Data privacy at edge',
        'Reduced cloud dependency',
        'Better user experience for IoT',
      ],
      cons: [
        'Complex distributed state',
        'Edge hardware management',
        'Difficult debugging',
        'Limited edge compute resources',
        'Data consistency across edges',
        'Security at edge locations',
        'Deployment complexity',
      ],
      bestFor: [
        'IoT applications',
        'Real-time gaming',
        'Autonomous vehicles',
        'Industrial automation',
        'CDN/Media streaming',
      ],
      baseCost: '$5,000-20,000/month + edge hardware',
      teamSize: '5-12 developers + IoT specialists',
      mvpTime: '2-4 months',
    },
  };

  const arch = architectures[architecture];
  
  // Adjust costs based on scale
  const estimatedCost = adjustCostForScale(arch.baseCost, userScale);
  const teamRequirements = adjustTeamForScale(arch.teamSize, userScale);
  const timeToMvp = arch.mvpTime;

  return {
    name: arch.name,
    summary: arch.summary,
    pros: arch.pros,
    cons: arch.cons,
    bestFor: arch.bestFor,
    estimatedCost,
    teamRequirements,
    timeToMvp,
  };
}

function calculateTradeOffs(arch1: string, arch2: string, userScale: string, domain: string) {
  const categories = [
    'Scalability',
    'Cost Efficiency',
    'Development Speed',
    'Operational Complexity',
    'Fault Tolerance',
    'Performance',
    'Team Requirements',
    'Vendor Lock-in',
  ];

  const scores: Record<string, Record<string, { score: number; details: string }>> = {
    'serverless-event-driven': {
      'Scalability': { score: 9, details: 'Auto-scales from 0 to millions of concurrent requests without configuration' },
      'Cost Efficiency': { score: 8, details: 'Pay-per-execution at low scale, but can become expensive at very high scale' },
      'Development Speed': { score: 9, details: 'Focus purely on business logic, minimal boilerplate' },
      'Operational Complexity': { score: 3, details: 'Managed services reduce ops burden significantly' },
      'Fault Tolerance': { score: 8, details: 'Built-in redundancy and automatic failover' },
      'Performance': { score: 6, details: 'Cold starts can impact latency, warm execution is fast' },
      'Team Requirements': { score: 2, details: 'Small team can manage, cloud expertise helpful' },
      'Vendor Lock-in': { score: 7, details: 'Significant lock-in to cloud provider services and patterns' },
    },
    'microservices-kubernetes': {
      'Scalability': { score: 9, details: 'Fine-grained horizontal scaling per service with HPA' },
      'Cost Efficiency': { score: 5, details: 'Base cluster cost is high, but efficient at scale' },
      'Development Speed': { score: 5, details: 'Initial setup slow, but enables parallel team development' },
      'Operational Complexity': { score: 8, details: 'Requires dedicated DevOps, complex tooling' },
      'Fault Tolerance': { score: 9, details: 'Service isolation, circuit breakers, auto-healing' },
      'Performance': { score: 8, details: 'Consistent performance, no cold starts' },
      'Team Requirements': { score: 8, details: 'Large team with specialized roles needed' },
      'Vendor Lock-in': { score: 3, details: 'K8s is portable across cloud providers' },
    },
    'monolith-modular': {
      'Scalability': { score: 5, details: 'Vertical scaling with limited horizontal options' },
      'Cost Efficiency': { score: 9, details: 'Lowest infrastructure cost, simple hosting' },
      'Development Speed': { score: 9, details: 'Fastest path to MVP, simple tooling' },
      'Operational Complexity': { score: 2, details: 'Single deployment unit, straightforward ops' },
      'Fault Tolerance': { score: 4, details: 'Single point of failure, requires careful design' },
      'Performance': { score: 7, details: 'In-process calls are fast, no network overhead' },
      'Team Requirements': { score: 2, details: 'Small team can be highly productive' },
      'Vendor Lock-in': { score: 2, details: 'Standard application, easy to move' },
    },
    'hybrid-cloud': {
      'Scalability': { score: 7, details: 'Cloud burst capability with on-prem baseline' },
      'Cost Efficiency': { score: 6, details: 'Optimized for predictable workloads, complex billing' },
      'Development Speed': { score: 4, details: 'Complex setup, multiple environments to manage' },
      'Operational Complexity': { score: 9, details: 'Multiple environments, networking, security' },
      'Fault Tolerance': { score: 8, details: 'Geographic redundancy, multiple failure domains' },
      'Performance': { score: 6, details: 'Latency between environments can be an issue' },
      'Team Requirements': { score: 9, details: 'Diverse skills needed: cloud, on-prem, networking' },
      'Vendor Lock-in': { score: 3, details: 'Flexibility to use multiple providers' },
    },
    'edge-computing': {
      'Scalability': { score: 7, details: 'Scales at edge locations, complexity in coordination' },
      'Cost Efficiency': { score: 5, details: 'Reduces bandwidth costs but edge infrastructure is expensive' },
      'Development Speed': { score: 4, details: 'Complex distributed development model' },
      'Operational Complexity': { score: 9, details: 'Managing distributed edge nodes is challenging' },
      'Fault Tolerance': { score: 7, details: 'Edge nodes can operate independently' },
      'Performance': { score: 10, details: 'Ultra-low latency for edge-local operations' },
      'Team Requirements': { score: 8, details: 'Specialized IoT and distributed systems expertise' },
      'Vendor Lock-in': { score: 4, details: 'Edge platforms vary, some portability' },
    },
  };

  return categories.map(category => {
    const arch1Data = scores[arch1][category];
    const arch2Data = scores[arch2][category];

    return {
      category,
      architecture1Score: arch1Data.score,
      architecture2Score: arch2Data.score,
      architecture1Details: arch1Data.details,
      architecture2Details: arch2Data.details,
    };
  });
}

function generateRecommendation(
  arch1: string,
  arch2: string,
  tradeOffs: any[],
  priorities: string[],
  userScale: string
) {
  // Map priorities to trade-off categories
  const priorityMapping: Record<string, string[]> = {
    'cost': ['Cost Efficiency'],
    'scalability': ['Scalability', 'Fault Tolerance'],
    'time-to-market': ['Development Speed', 'Operational Complexity'],
    'team-expertise': ['Team Requirements', 'Operational Complexity'],
    'compliance': ['Vendor Lock-in', 'Fault Tolerance'],
    'performance': ['Performance', 'Scalability'],
    'flexibility': ['Vendor Lock-in', 'Scalability'],
  };

  // Calculate weighted scores
  let arch1Score = 0;
  let arch2Score = 0;
  let totalWeight = 0;

  for (const priority of priorities) {
    const categories = priorityMapping[priority] || [];
    for (const category of categories) {
      const tradeOff = tradeOffs.find(t => t.category === category);
      if (tradeOff) {
        const weight = priorities.indexOf(priority) === 0 ? 2 : 1; // Higher weight for first priority
        arch1Score += tradeOff.architecture1Score * weight;
        arch2Score += tradeOff.architecture2Score * weight;
        totalWeight += weight;
      }
    }
  }

  // Scale-based adjustments - CRITICAL for proper recommendations
  // Debug: log scale detection
  console.log(`   📏 Scale detection: userScale="${userScale}"`);
  
  const lowerScale = userScale.toLowerCase();
  const isVeryLargeScale = lowerScale.includes('very-large') || lowerScale.includes('massive') || lowerScale.includes('1m') || lowerScale.includes('5m') || lowerScale.includes('10m') || lowerScale.includes('million');
  const isLargeScale = lowerScale.includes('large') && (lowerScale.includes('100k') || lowerScale.includes('10k-100k'));
  const isSmallScale = lowerScale.includes('small') || lowerScale.includes('< 1k') || lowerScale.includes('<1k');
  const isMediumScale = lowerScale.includes('medium') || lowerScale.includes('1k-10k');
  
  // If no scale detected, default to small/medium (favor serverless)
  const defaultToSmall = !isVeryLargeScale && !isLargeScale && !isSmallScale && !isMediumScale;
  
  console.log(`   📏 Detected: veryLarge=${isVeryLargeScale}, large=${isLargeScale}, small=${isSmallScale}, medium=${isMediumScale}, default=${defaultToSmall}`);
  
  if (isVeryLargeScale) {
    // For very large scale (>100K users), strongly favor microservices
    if (arch1 === 'microservices-kubernetes') {
      arch1Score += 20;
    } else if (arch1 === 'serverless-event-driven') {
      arch1Score -= 10;
    }
    
    if (arch2 === 'microservices-kubernetes') {
      arch2Score += 20;
    } else if (arch2 === 'serverless-event-driven') {
      arch2Score -= 10;
    }
  } else if (isLargeScale) {
    // For large scale (10K-100K), both can work - slight edge to K8s
    if (arch1 === 'microservices-kubernetes') arch1Score += 5;
    if (arch2 === 'microservices-kubernetes') arch2Score += 5;
  } else {
    // For small/medium scale OR unknown scale, STRONGLY favor serverless
    // This is the default path - serverless is ideal for most apps
    if (arch1 === 'serverless-event-driven') {
      arch1Score += 25; // Very strong boost for serverless
    } else if (arch1 === 'microservices-kubernetes') {
      arch1Score -= 15; // Strong penalty - K8s is overkill
    } else if (arch1 === 'monolith-modular') {
      arch1Score += 15;
    }
    
    if (arch2 === 'serverless-event-driven') {
      arch2Score += 25;
    } else if (arch2 === 'microservices-kubernetes') {
      arch2Score -= 15;
    } else if (arch2 === 'monolith-modular') {
      arch2Score += 15;
    }
  }
  
  console.log(`   📊 Final scores: arch1(${arch1})=${arch1Score}, arch2(${arch2})=${arch2Score}`);

  const preferred = arch1Score >= arch2Score ? arch1 : arch2;
  const archNames: Record<string, string> = {
    'serverless-event-driven': 'Serverless Event-Driven',
    'microservices-kubernetes': 'Microservices on Kubernetes',
    'monolith-modular': 'Modular Monolith',
    'hybrid-cloud': 'Hybrid Cloud',
    'edge-computing': 'Edge Computing',
  };

  const reasoning = generateReasoning(preferred, priorities, userScale, tradeOffs, arch1, arch2);
  const migrationPath = generateMigrationPath(arch1, arch2, preferred);

  return {
    preferred: archNames[preferred],
    reasoning,
    migrationPath,
  };
}

function generateReasoning(
  preferred: string,
  priorities: string[],
  userScale: string,
  tradeOffs: any[],
  arch1: string,
  arch2: string
) {
  const reasonParts: string[] = [];
  const lowerScale = userScale.toLowerCase();
  const isVeryLargeScale = lowerScale.includes('very-large') || lowerScale.includes('massive') || lowerScale.includes('1m') || lowerScale.includes('5m') || lowerScale.includes('10m') || lowerScale.includes('million');

  // Scale-based reasoning
  if (isVeryLargeScale && preferred === 'microservices-kubernetes') {
    reasonParts.push(`For ${userScale}, Microservices on Kubernetes provides the fault isolation, independent scaling, and consistent performance required at this scale`);
    reasonParts.push('Serverless can face cold start latency issues and cost unpredictability with millions of users');
  } else if (isVeryLargeScale && preferred === 'serverless-event-driven') {
    reasonParts.push(`Even at ${userScale}, Serverless can work for event-driven workloads with proper architecture`);
  } else if (preferred === 'serverless-event-driven') {
    reasonParts.push(`For ${userScale}, Serverless Event-Driven architecture is the ideal choice - it provides automatic scaling, pay-per-use pricing, zero infrastructure management, and rapid development velocity`);
    reasonParts.push('Kubernetes would add unnecessary operational complexity and cost for this scale. Serverless is perfect for integration patterns like EIP where event-driven workflows shine');
  } else if (preferred === 'microservices-kubernetes') {
    reasonParts.push(`For ${userScale}, Microservices on Kubernetes may be considered if you need specific technology flexibility or have existing K8s expertise`);
  }

  // Priority-based reasoning
  if (priorities.includes('cost') && preferred === 'serverless-event-driven') {
    reasonParts.push('Serverless provides optimal cost efficiency with pay-per-use pricing for variable workloads');
  }
  if (priorities.includes('cost') && preferred === 'microservices-kubernetes') {
    reasonParts.push('While K8s has higher base cost, it becomes cost-effective at scale with predictable pricing');
  }
  
  if (priorities.includes('scalability')) {
    if (preferred === 'microservices-kubernetes') {
      reasonParts.push('K8s provides fine-grained horizontal scaling per service with HPA and VPA');
    } else if (preferred === 'serverless-event-driven') {
      reasonParts.push('Serverless auto-scales seamlessly from zero to peak demand');
    }
  }
  
  if (priorities.includes('time-to-market') && ['serverless-event-driven', 'monolith-modular'].includes(preferred)) {
    reasonParts.push('Faster development velocity enables quicker MVP delivery');
  }
  
  if (priorities.includes('team-expertise')) {
    if (preferred === 'microservices-kubernetes') {
      reasonParts.push('Requires dedicated DevOps expertise but enables team autonomy');
    } else {
      reasonParts.push('Operational complexity aligns with available team expertise');
    }
  }

  // Default reasoning if empty
  if (reasonParts.length === 0) {
    if (preferred === 'microservices-kubernetes') {
      reasonParts.push('Microservices provides technology flexibility, fault isolation, and enterprise-grade scalability');
    } else {
      reasonParts.push('This architecture provides the best balance for your requirements');
    }
  }

  return reasonParts.join('. ') + '. Consider the migration path for future evolution.';
}

function generateMigrationPath(arch1: string, arch2: string, preferred: string) {
  const paths: Record<string, Record<string, string>> = {
    'monolith-modular': {
      'serverless-event-driven': 'Start with monolith, extract functions to Lambda as scale demands. Use Strangler Fig pattern.',
      'microservices-kubernetes': 'Build monolith first, decompose into microservices as team grows. Use domain-driven design.',
    },
    'serverless-event-driven': {
      'microservices-kubernetes': 'Begin serverless, migrate compute-heavy services to containers when cold starts become an issue.',
      'monolith-modular': 'Extract frequently-called functions to monolith if cost becomes prohibitive.',
    },
    'microservices-kubernetes': {
      'serverless-event-driven': 'Move event-triggered workloads to serverless, keep stateful services on K8s.',
      'monolith-modular': 'Consider merging services if operational overhead outweighs benefits.',
    },
  };

  const nonPreferred = arch1 === preferred ? arch2 : arch1;
  
  if (paths[preferred]?.[nonPreferred]) {
    return paths[preferred][nonPreferred];
  }
  
  return `Both architectures can coexist. Consider a gradual migration approach, starting with ${preferred} for new features while maintaining existing systems.`;
}

function adjustCostForScale(baseCost: string, userScale: string): string {
  const multipliers: Record<string, number> = {
    'small': 0.5,
    'medium': 1,
    'large': 3,
    'very-large': 8,
    'massive': 20,
  };

  // Find scale category
  let multiplier = 1;
  for (const [scale, mult] of Object.entries(multipliers)) {
    if (userScale.toLowerCase().includes(scale)) {
      multiplier = mult;
      break;
    }
  }

  // Parse and adjust base cost
  const costMatch = baseCost.match(/\$([0-9,]+)-([0-9,]+)/);
  if (costMatch) {
    const low = parseInt(costMatch[1].replace(',', '')) * multiplier;
    const high = parseInt(costMatch[2].replace(',', '')) * multiplier;
    return `$${low.toLocaleString()}-${high.toLocaleString()}/month at ${userScale}`;
  }

  return baseCost;
}

function adjustTeamForScale(baseTeam: string, userScale: string): string {
  if (userScale.includes('large') || userScale.includes('massive')) {
    const match = baseTeam.match(/(\d+)-(\d+)/);
    if (match) {
      const low = parseInt(match[1]) * 2;
      const high = parseInt(match[2]) * 2;
      return `${low}-${high} developers (scaled for ${userScale})`;
    }
  }
  return baseTeam;
}

function generateComparisonMatrix(arch1: any, arch2: any, tradeOffs: any[]): string {
  let matrix = `| Category | ${arch1.name} | ${arch2.name} |\n`;
  matrix += `|----------|------------|------------|\n`;
  
  for (const tradeOff of tradeOffs) {
    const score1 = '⭐'.repeat(Math.ceil(tradeOff.architecture1Score / 2));
    const score2 = '⭐'.repeat(Math.ceil(tradeOff.architecture2Score / 2));
    matrix += `| ${tradeOff.category} | ${score1} (${tradeOff.architecture1Score}/10) | ${score2} (${tradeOff.architecture2Score}/10) |\n`;
  }

  return matrix;
}
