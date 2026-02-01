import { createTool } from '@mastra/core/tools';
import { z } from 'zod';

// Schema for functional requirements analysis
// Using z.coerce.number() to handle LLMs that send numbers as strings
const requirementAnalysisSchema = z.object({
  requirement: z.string().describe('The functional requirement to analyze'),
  expectedUsers: z.coerce.number().optional().describe('Expected number of users'),
  scalabilityNeeds: z.enum(['low', 'medium', 'high', 'extreme']).optional(),
  budgetConstraint: z.enum(['startup', 'growth', 'enterprise']).optional(),
});

const analysisOutputSchema = z.object({
  parsedRequirement: z.object({
    domain: z.string(),
    coreFeatures: z.array(z.string()),
    userScale: z.string(),
    dataRequirements: z.array(z.string()),
    integrationPoints: z.array(z.string()),
    complianceNeeds: z.array(z.string()),
  }),
  scalabilityProfile: z.object({
    readWriteRatio: z.string(),
    peakLoadPattern: z.string(),
    dataGrowthRate: z.string(),
    geographicDistribution: z.string(),
  }),
  technicalConstraints: z.array(z.string()),
  recommendedPatterns: z.array(z.string()),
});

export const architectureAnalysisTool = createTool({
  id: 'architectureAnalysisTool',
  description: 'STEP 1: Analyzes a user requirement text string to extract domain, features, and constraints. Input: requirement (string like "ride-sharing app for 100k users"). Do NOT use for diagrams.',
  inputSchema: requirementAnalysisSchema,
  outputSchema: analysisOutputSchema,
  execute: async ({ requirement, expectedUsers, scalabilityNeeds, budgetConstraint }) => {
    // Parse the requirement to extract key architectural considerations
    const analysis = analyzeRequirement(requirement, expectedUsers, scalabilityNeeds, budgetConstraint);
    return analysis;
  },
});

function analyzeRequirement(
  requirement: string,
  expectedUsers?: number,
  scalabilityNeeds?: string,
  budgetConstraint?: string
) {
  const lowerReq = requirement.toLowerCase();
  
  // Domain detection
  const domains = detectDomains(lowerReq);
  const domain = domains[0] || 'general-application';
  
  // Core features extraction
  const coreFeatures = extractCoreFeatures(lowerReq);
  
  // User scale analysis
  const userScale = analyzeUserScale(expectedUsers, lowerReq);
  
  // Data requirements
  const dataRequirements = extractDataRequirements(lowerReq);
  
  // Integration points
  const integrationPoints = extractIntegrationPoints(lowerReq);
  
  // Compliance needs
  const complianceNeeds = extractComplianceNeeds(lowerReq, domain);
  
  // Scalability profile
  const scalabilityProfile = buildScalabilityProfile(lowerReq, expectedUsers, scalabilityNeeds);
  
  // Technical constraints
  const technicalConstraints = identifyConstraints(lowerReq, budgetConstraint);
  
  // Recommended patterns
  const recommendedPatterns = recommendPatterns(domain, userScale, scalabilityProfile);

  return {
    parsedRequirement: {
      domain,
      coreFeatures,
      userScale,
      dataRequirements,
      integrationPoints,
      complianceNeeds,
    },
    scalabilityProfile,
    technicalConstraints,
    recommendedPatterns,
  };
}

function detectDomains(req: string): string[] {
  // Order matters - more specific domains should come first
  const domainKeywords: Record<string, string[]> = {
    // Integration/EIP patterns first (very specific)
    'integration': ['integration', 'eip', 'enterprise integration', 'camel', 'mulesoft', 'esb', 'middleware', 'api gateway', 'orchestration', 'choreography', 'saga', 'etl', 'data pipeline', 'connector', 'adapter', 'transform', 'routing'],
    // Specific domains
    'digital-wallet': ['wallet', 'p2p', 'peer-to-peer', 'split', 'bill split', 'venmo', 'cashapp', 'paytm', 'gpay'],
    'ride-sharing': ['ride', 'taxi', 'cab', 'transport', 'uber', 'lyft', 'driver', 'passenger', 'carpool'],
    'food-delivery': ['food', 'delivery', 'restaurant', 'menu', 'doordash', 'ubereats', 'grubhub'],
    'e-commerce': ['shop', 'store', 'cart', 'checkout', 'product', 'catalog', 'inventory', 'order', 'amazon'],
    'social-media': ['social', 'post', 'feed', 'follow', 'like', 'share', 'comment', 'friend', 'instagram', 'facebook'],
    'fintech': ['banking', 'bank', 'loan', 'credit', 'debit', 'atm', 'account balance', 'finance'],
    'healthcare': ['health', 'medical', 'patient', 'doctor', 'appointment', 'diagnosis', 'hospital', 'clinic'],
    'streaming': ['video', 'stream', 'watch', 'content', 'media', 'play', 'subscription', 'netflix', 'youtube'],
    'messaging': ['chat', 'message', 'notification', 'real-time', 'communication', 'whatsapp', 'telegram'],
    'iot': ['iot', 'sensor', 'device', 'telemetry', 'smart', 'connected', 'home automation'],
    'analytics': ['analytics', 'dashboard', 'report', 'metrics', 'insights', 'data visualization'],
    'marketplace': ['marketplace', 'listing', 'buyer', 'seller', 'auction', 'bidding', 'ebay', 'etsy'],
  };

  const detected: string[] = [];
  for (const [domain, keywords] of Object.entries(domainKeywords)) {
    if (keywords.some(kw => req.includes(kw))) {
      detected.push(domain);
    }
  }
  
  // If payment/transaction mentioned without specific wallet keywords, default to fintech
  if (detected.length === 0 && (req.includes('payment') || req.includes('transaction') || req.includes('money') || req.includes('transfer'))) {
    detected.push('fintech');
  }
  
  return detected.length > 0 ? detected : ['general-application'];
}

function extractCoreFeatures(req: string): string[] {
  const features: string[] = [];
  
  const featurePatterns: Record<string, string[]> = {
    'User Authentication': ['login', 'auth', 'user', 'account', 'sign'],
    'Real-time Updates': ['real-time', 'live', 'instant', 'notification'],
    'Location Services': ['location', 'gps', 'map', 'geo', 'tracking'],
    'Payment Processing': ['payment', 'pay', 'checkout', 'transaction'],
    'Search & Discovery': ['search', 'find', 'discover', 'browse'],
    'Messaging': ['message', 'chat', 'communicate'],
    'File Storage': ['file', 'upload', 'storage', 'media', 'image'],
    'Analytics': ['analytics', 'report', 'dashboard', 'metric'],
    'Scheduling': ['schedule', 'book', 'appointment', 'calendar'],
    'Rating & Reviews': ['rating', 'review', 'feedback', 'star'],
  };

  for (const [feature, keywords] of Object.entries(featurePatterns)) {
    if (keywords.some(kw => req.includes(kw))) {
      features.push(feature);
    }
  }

  // Add default features based on scale
  if (features.length === 0) {
    features.push('User Management', 'Data Storage', 'API Gateway');
  }

  return features;
}

function analyzeUserScale(expectedUsers?: number, req?: string): string {
  if (expectedUsers) {
    if (expectedUsers < 1000) return 'small (< 1K users)';
    if (expectedUsers < 10000) return 'medium (1K-10K users)';
    if (expectedUsers < 100000) return 'large (10K-100K users)';
    if (expectedUsers < 1000000) return 'very-large (100K-1M users)';
    return 'massive (> 1M users)';
  }
  
  // Extract from requirement text
  const scalePatterns = [
    { pattern: /(\d+)k\s*(daily\s*)?(user|customer)/i, multiplier: 1000 },
    { pattern: /(\d+)m\s*(daily\s*)?(user|customer)/i, multiplier: 1000000 },
    { pattern: /(\d+)\s*(daily\s*)?(user|customer)/i, multiplier: 1 },
  ];

  if (req) {
    for (const { pattern, multiplier } of scalePatterns) {
      const match = req.match(pattern);
      if (match) {
        const count = parseInt(match[1]) * multiplier;
        return analyzeUserScale(count);
      }
    }
  }

  return 'medium (1K-10K users)';
}

function extractDataRequirements(req: string): string[] {
  const requirements: string[] = [];
  
  const dataPatterns: Record<string, string[]> = {
    'Relational Data': ['user', 'order', 'product', 'account', 'relation'],
    'Time-series Data': ['tracking', 'telemetry', 'log', 'metric', 'history'],
    'Geospatial Data': ['location', 'map', 'gps', 'geo', 'coordinate'],
    'Document Storage': ['document', 'file', 'media', 'content'],
    'Graph Data': ['social', 'network', 'connection', 'friend', 'follow'],
    'Cache/Session': ['session', 'cache', 'real-time'],
    'Search Index': ['search', 'full-text', 'elastic'],
    'Event Streams': ['event', 'stream', 'queue', 'notification'],
  };

  for (const [dataType, keywords] of Object.entries(dataPatterns)) {
    if (keywords.some(kw => req.includes(kw))) {
      requirements.push(dataType);
    }
  }

  if (requirements.length === 0) {
    requirements.push('Relational Data', 'Cache/Session');
  }

  return requirements;
}

function extractIntegrationPoints(req: string): string[] {
  const integrations: string[] = [];
  
  const integrationPatterns: Record<string, string[]> = {
    'Payment Gateway': ['payment', 'stripe', 'paypal', 'checkout'],
    'Maps/Geolocation': ['map', 'location', 'gps', 'tracking'],
    'Push Notifications': ['notification', 'push', 'alert'],
    'SMS/Email': ['sms', 'email', 'verification'],
    'Social Auth': ['facebook', 'google', 'oauth', 'social login'],
    'Cloud Storage': ['s3', 'blob', 'cdn', 'media'],
    'Analytics': ['analytics', 'tracking', 'mixpanel', 'amplitude'],
    'Monitoring': ['monitor', 'log', 'observability'],
  };

  for (const [integration, keywords] of Object.entries(integrationPatterns)) {
    if (keywords.some(kw => req.includes(kw))) {
      integrations.push(integration);
    }
  }

  return integrations;
}

function extractComplianceNeeds(req: string, domain: string): string[] {
  const compliance: string[] = [];
  
  // Domain-specific compliance
  const domainCompliance: Record<string, string[]> = {
    'fintech': ['PCI-DSS', 'SOC2', 'KYC/AML'],
    'healthcare': ['HIPAA', 'HITECH', 'FDA 21 CFR Part 11'],
    'e-commerce': ['PCI-DSS', 'GDPR'],
    'social-media': ['GDPR', 'CCPA', 'COPPA'],
  };

  if (domainCompliance[domain]) {
    compliance.push(...domainCompliance[domain]);
  }

  // Keyword-based compliance
  if (req.includes('gdpr') || req.includes('europe') || req.includes('eu')) {
    if (!compliance.includes('GDPR')) compliance.push('GDPR');
  }
  if (req.includes('hipaa') || req.includes('medical') || req.includes('health')) {
    if (!compliance.includes('HIPAA')) compliance.push('HIPAA');
  }

  return compliance;
}

function buildScalabilityProfile(req: string, expectedUsers?: number, scalabilityNeeds?: string) {
  const userCount = expectedUsers || 10000;
  
  // Determine read/write ratio based on domain
  let readWriteRatio = '70:30';
  if (req.includes('social') || req.includes('feed')) readWriteRatio = '90:10';
  if (req.includes('messaging') || req.includes('chat')) readWriteRatio = '50:50';
  if (req.includes('analytics') || req.includes('log')) readWriteRatio = '20:80';

  // Peak load pattern
  let peakLoadPattern = 'business-hours';
  if (req.includes('ride') || req.includes('food') || req.includes('delivery')) {
    peakLoadPattern = 'lunch-dinner-peaks';
  }
  if (req.includes('streaming') || req.includes('entertainment')) {
    peakLoadPattern = 'evening-weekend-peaks';
  }
  if (req.includes('global') || req.includes('worldwide')) {
    peakLoadPattern = '24/7-global';
  }

  // Data growth rate
  let dataGrowthRate = 'moderate';
  if (userCount > 100000) dataGrowthRate = 'high';
  if (userCount > 1000000) dataGrowthRate = 'very-high';
  if (req.includes('iot') || req.includes('telemetry')) dataGrowthRate = 'extreme';

  // Geographic distribution
  let geographicDistribution = 'single-region';
  if (req.includes('global') || req.includes('worldwide') || userCount > 100000) {
    geographicDistribution = 'multi-region';
  }

  return {
    readWriteRatio,
    peakLoadPattern,
    dataGrowthRate,
    geographicDistribution,
  };
}

function identifyConstraints(req: string, budgetConstraint?: string): string[] {
  const constraints: string[] = [];

  if (budgetConstraint === 'startup') {
    constraints.push('Cost optimization priority', 'Minimal operational overhead', 'Quick time-to-market');
  } else if (budgetConstraint === 'growth') {
    constraints.push('Balance cost and scalability', 'Moderate operational complexity acceptable');
  } else if (budgetConstraint === 'enterprise') {
    constraints.push('Scalability priority', 'High availability required', 'Compliance requirements');
  }

  if (req.includes('real-time')) constraints.push('Low latency requirement');
  if (req.includes('global')) constraints.push('Multi-region deployment');
  if (req.includes('mobile')) constraints.push('Mobile-first API design');
  if (req.includes('offline')) constraints.push('Offline-first capability');

  return constraints;
}

function recommendPatterns(domain: string, userScale: string, scalabilityProfile: any): string[] {
  const patterns: string[] = [];

  // Base patterns for all architectures
  patterns.push('API Gateway Pattern');

  // Scale-based patterns
  if (userScale.includes('large') || userScale.includes('massive')) {
    patterns.push('CQRS', 'Event Sourcing', 'Database Sharding');
  }

  // Domain-specific patterns
  const domainPatterns: Record<string, string[]> = {
    'ride-sharing': ['Saga Pattern', 'Event-Driven Architecture', 'Geospatial Indexing'],
    'e-commerce': ['Saga Pattern', 'Circuit Breaker', 'Cache-Aside'],
    'social-media': ['Fan-out on Write', 'CQRS', 'Event Sourcing'],
    'fintech': ['Saga Pattern', 'Two-Phase Commit', 'Idempotency Pattern'],
    'messaging': ['Pub/Sub', 'WebSocket', 'Message Queue'],
    'streaming': ['CDN Distribution', 'Adaptive Bitrate', 'Edge Computing'],
  };

  if (domainPatterns[domain]) {
    patterns.push(...domainPatterns[domain]);
  }

  // Scalability profile based patterns
  if (scalabilityProfile.geographicDistribution === 'multi-region') {
    patterns.push('Multi-Region Active-Active', 'Global Load Balancing');
  }

  return [...new Set(patterns)];
}
