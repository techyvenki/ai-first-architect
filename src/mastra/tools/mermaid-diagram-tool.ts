import { createTool } from '@mastra/core/tools';
import { z } from 'zod';

const diagramInputSchema = z.object({
  architectureType: z.enum([
    'serverless-event-driven',
    'microservices-kubernetes',
    'monolith-modular',
    'hybrid-cloud',
    'edge-computing',
    'custom'
  ]).describe('The type of architecture to generate a diagram for'),
  domain: z.string().describe('The application domain (e.g., ride-sharing, e-commerce)'),
  components: z.array(z.string()).optional().describe('Specific components to include'),
  showDataFlow: z.boolean().optional().default(true),
  showInfrastructure: z.boolean().optional().default(true),
});

const diagramOutputSchema = z.object({
  mermaidCode: z.string(),
  diagramType: z.string(),
  description: z.string(),
  keyComponents: z.array(z.object({
    name: z.string(),
    purpose: z.string(),
  })),
});

export const mermaidDiagramTool = createTool({
  id: 'mermaidDiagramTool',
  description: 'STEP 2: Generates Mermaid.js diagram code. Input: architectureType (enum), domain (string). Use AFTER analyzing requirements. Do NOT pass requirement text here.',
  inputSchema: diagramInputSchema,
  outputSchema: diagramOutputSchema,
  execute: async ({ architectureType, domain, components, showDataFlow, showInfrastructure }) => {
    return generateArchitectureDiagram(architectureType, domain, components || [], showDataFlow ?? true, showInfrastructure ?? true);
  },
});

function generateArchitectureDiagram(
  architectureType: string,
  domain: string,
  customComponents: string[],
  showDataFlow: boolean,
  showInfrastructure: boolean
) {
  switch (architectureType) {
    case 'serverless-event-driven':
      return generateServerlessDiagram(domain, customComponents, showDataFlow);
    case 'microservices-kubernetes':
      return generateMicroservicesDiagram(domain, customComponents, showInfrastructure);
    case 'monolith-modular':
      return generateModularMonolithDiagram(domain, customComponents);
    case 'hybrid-cloud':
      return generateHybridCloudDiagram(domain, customComponents);
    case 'edge-computing':
      return generateEdgeComputingDiagram(domain, customComponents);
    default:
      return generateCustomDiagram(domain, customComponents);
  }
}

function generateServerlessDiagram(domain: string, components: string[], showDataFlow: boolean) {
  const domainComponents = getDomainSpecificComponents(domain);
  const additionalSvcs = domainComponents.additionalServices || ['Support Service', 'Admin Service', 'Config Service'];
  
  const mermaidCode = `graph TB
    subgraph "Client Layer"
        MA[📱 Mobile App]
        WA[🌐 Web App]
        TP[🔌 Third-party APIs]
    end

    subgraph "API Gateway & CDN"
        CDN[☁️ CloudFront CDN]
        APIG[🚪 API Gateway]
        WAF[🛡️ WAF]
    end

    subgraph "Serverless Compute - ${domain}"
        AUTH[⚡ Auth Lambda]
        CORE[⚡ ${domainComponents.coreLambda}]
        NOTIFY[⚡ Notification Lambda]
        PROCESS[⚡ ${domainComponents.processLambda}]
        EXTRA1[⚡ ${additionalSvcs[0]} Lambda]
        EXTRA2[⚡ ${additionalSvcs[1]} Lambda]
    end

    subgraph "Event Bus"
        EB[📨 EventBridge]
        SQS[📬 SQS Queues]
        SNS[📢 SNS Topics]
    end

    subgraph "Data Layer"
        DDB[(🗄️ DynamoDB - ${domain})]
        S3[(📦 S3 Storage)]
        ES[(🔍 OpenSearch)]
        CACHE[(⚡ ElastiCache)]
    end

    subgraph "Real-time"
        WS[🔄 WebSocket API]
        IOT[📡 IoT Core]
    end

    subgraph "Observability"
        CW[📊 CloudWatch]
        XRAY[🔬 X-Ray]
    end

    MA --> CDN
    WA --> CDN
    CDN --> WAF
    WAF --> APIG
    TP --> APIG

    APIG --> AUTH
    APIG --> CORE
    APIG --> WS
    APIG --> EXTRA1

    AUTH --> DDB
    CORE --> EB
    CORE --> DDB
    CORE --> CACHE
    EXTRA1 --> CORE
    EXTRA2 --> DDB

    EB --> SQS
    EB --> SNS
    SQS --> PROCESS
    SQS --> EXTRA2
    SNS --> NOTIFY

    PROCESS --> DDB
    PROCESS --> ES
    NOTIFY --> IOT

    WS --> IOT
    IOT --> MA

    CORE --> CW
    PROCESS --> XRAY`;

  return {
    mermaidCode,
    diagramType: `Serverless Event-Driven Architecture for ${domain}`,
    description: `A fully serverless architecture using AWS Lambda functions connected via EventBridge for event-driven communication. Optimized for ${domain} workloads with automatic scaling and pay-per-use pricing.`,
    keyComponents: [
      { name: 'API Gateway', purpose: 'Entry point for all HTTP requests with rate limiting and authentication' },
      { name: 'Lambda Functions', purpose: 'Stateless compute units handling business logic' },
      { name: 'EventBridge', purpose: 'Central event bus for decoupled communication' },
      { name: 'DynamoDB', purpose: 'NoSQL database with single-digit millisecond latency' },
      { name: 'ElastiCache', purpose: 'In-memory caching for hot data' },
      { name: 'WebSocket API', purpose: 'Real-time bidirectional communication' },
    ],
  };
}

function generateMicroservicesDiagram(domain: string, components: string[], showInfrastructure: boolean) {
  const domainComponents = getDomainSpecificComponents(domain);
  const additionalSvcs = domainComponents.additionalServices || ['Support Service', 'Admin Service', 'Config Service'];

  const mermaidCode = `graph TB
    subgraph "Ingress Layer"
        LB[⚖️ Load Balancer]
        ING[🚪 Ingress Controller]
        MESH[🕸️ Service Mesh - Istio]
    end

    subgraph "API Layer"
        GW[🚀 API Gateway]
        AUTH[🔐 Auth Service]
        RATE[⏱️ Rate Limiter]
    end

    subgraph "Core Services - ${domain}"
        US[👤 User Service]
        CS[${domainComponents.coreServiceIcon} ${domainComponents.coreService}]
        NS[🔔 Notification Service]
        PS[💳 Payment Service]
        SS[🔍 Search Service]
        EX1[⚙️ ${additionalSvcs[0]}]
        EX2[⚙️ ${additionalSvcs[1]}]
    end

    subgraph "Data Services"
        DS[📊 ${domainComponents.dataService}]
        AS[📈 Analytics Service]
        RS[📝 Reporting Service]
    end

    subgraph "Message Queue"
        KAFKA[📨 Kafka Cluster]
        REDIS[⚡ Redis Pub/Sub]
    end

    subgraph "Data Stores - ${domain}"
        PG[(🐘 PostgreSQL)]
        MG[(🍃 MongoDB)]
        ES[(🔍 Elasticsearch)]
        RD[(⚡ Redis Cache)]
    end

    subgraph "Kubernetes Infrastructure"
        HPA[📊 HPA - Auto Scaling]
        PDB[🛡️ Pod Disruption Budget]
        CM[🗺️ Config Maps]
        SEC[🔒 Secrets Manager]
    end

    subgraph "Observability Stack"
        PROM[📈 Prometheus]
        GRAF[📊 Grafana]
        JAE[🔬 Jaeger Tracing]
        ELK[📋 ELK Stack]
    end

    LB --> ING
    ING --> MESH
    MESH --> GW
    GW --> AUTH
    GW --> RATE

    AUTH --> US
    RATE --> CS
    RATE --> PS
    RATE --> SS
    RATE --> EX1

    US --> PG
    CS --> MG
    CS --> KAFKA
    PS --> PG
    SS --> ES
    EX1 --> CS
    EX2 --> MG

    KAFKA --> NS
    KAFKA --> DS
    KAFKA --> AS
    KAFKA --> EX2

    DS --> MG
    AS --> ES
    NS --> REDIS

    CS --> RD
    US --> RD

    HPA --> CS
    HPA --> US

    CS --> PROM
    US --> PROM
    PROM --> GRAF
    CS --> JAE
    CS --> ELK`;

  return {
    mermaidCode,
    diagramType: 'Microservices on Kubernetes Architecture',
    description: `A containerized microservices architecture deployed on Kubernetes with Istio service mesh. Designed for ${domain} with independent scaling, fault isolation, and comprehensive observability.`,
    keyComponents: [
      { name: 'Kubernetes', purpose: 'Container orchestration with auto-scaling and self-healing' },
      { name: 'Istio Service Mesh', purpose: 'Traffic management, security, and observability' },
      { name: 'Kafka', purpose: 'Distributed event streaming for async communication' },
      { name: 'PostgreSQL', purpose: 'ACID-compliant relational database for transactional data' },
      { name: 'MongoDB', purpose: 'Document store for flexible schema requirements' },
      { name: 'Redis', purpose: 'Caching and real-time pub/sub messaging' },
    ],
  };
}

function generateModularMonolithDiagram(domain: string, components: string[]) {
  const domainComponents = getDomainSpecificComponents(domain);

  const mermaidCode = `graph TB
    subgraph "Load Balancer"
        LB[⚖️ HAProxy/Nginx]
    end

    subgraph "Application Server"
        subgraph "API Layer"
            REST[🌐 REST API]
            GQL[📊 GraphQL]
            WS[🔄 WebSocket]
        end

        subgraph "Core Modules"
            AUTH[🔐 Auth Module]
            USER[👤 User Module]
            CORE[${domainComponents.coreServiceIcon} ${domainComponents.coreModule}]
            PAY[💳 Payment Module]
            NOTIF[🔔 Notification Module]
        end

        subgraph "Shared Kernel"
            EVT[📨 Event Dispatcher]
            CACHE[⚡ Cache Manager]
            LOG[📝 Logger]
            VAL[✅ Validators]
        end

        subgraph "Infrastructure Layer"
            ORM[🗄️ ORM / Data Mapper]
            QUEUE[📬 Job Queue]
            MAIL[📧 Mailer]
        end
    end

    subgraph "Data Layer"
        PG[(🐘 PostgreSQL)]
        RD[(⚡ Redis)]
        S3[(📦 Object Storage)]
    end

    subgraph "Background Workers"
        W1[⚙️ Queue Worker]
        W2[⏰ Scheduler]
    end

    LB --> REST
    LB --> GQL
    LB --> WS

    REST --> AUTH
    GQL --> AUTH
    AUTH --> USER
    AUTH --> CORE
    
    USER --> EVT
    CORE --> EVT
    CORE --> PAY
    PAY --> NOTIF

    EVT --> QUEUE
    
    AUTH --> ORM
    USER --> ORM
    CORE --> ORM
    PAY --> ORM

    CORE --> CACHE
    USER --> CACHE
    
    ORM --> PG
    CACHE --> RD
    CORE --> S3

    QUEUE --> W1
    W1 --> MAIL
    W2 --> QUEUE`;

  return {
    mermaidCode,
    diagramType: 'Modular Monolith Architecture',
    description: `A well-structured monolithic application with clear module boundaries for ${domain}. Provides simplicity of deployment while maintaining code organization that can evolve into microservices.`,
    keyComponents: [
      { name: 'Modular Structure', purpose: 'Clear boundaries between business domains' },
      { name: 'Event Dispatcher', purpose: 'Decoupled communication between modules' },
      { name: 'Single Database', purpose: 'Simplified data management and transactions' },
      { name: 'Background Workers', purpose: 'Async processing without complexity' },
      { name: 'Shared Kernel', purpose: 'Common utilities and cross-cutting concerns' },
      { name: 'Redis Cache', purpose: 'Performance optimization layer' },
    ],
  };
}

function generateHybridCloudDiagram(domain: string, components: string[]) {
  const mermaidCode = `graph TB
    subgraph "Public Cloud - AWS"
        subgraph "Edge"
            CF[☁️ CloudFront]
            WAF[🛡️ WAF]
        end
        
        subgraph "Compute"
            EKS[☸️ EKS Cluster]
            LAMBDA[⚡ Lambda]
        end
        
        subgraph "Data"
            RDS[(🐘 RDS)]
            DDB[(🗄️ DynamoDB)]
            S3[(📦 S3)]
        end
    end

    subgraph "Private Cloud / On-Premises"
        subgraph "Legacy Systems"
            ERP[🏢 ERP System]
            CRM[📞 CRM System]
            DW[📊 Data Warehouse]
        end
        
        subgraph "Sensitive Data"
            PII[(🔒 PII Database)]
            COMP[(📋 Compliance Data)]
        end
    end

    subgraph "Integration Layer"
        VPN[🔐 VPN/Direct Connect]
        MQ[📨 Message Queue]
        APIM[🚪 API Management]
    end

    subgraph "Multi-Cloud Services"
        GCP_AI[🧠 GCP AI/ML]
        AZURE_AD[🔐 Azure AD]
    end

    CF --> WAF
    WAF --> EKS
    EKS --> LAMBDA
    
    EKS --> RDS
    LAMBDA --> DDB
    EKS --> S3

    EKS --> VPN
    VPN --> ERP
    VPN --> CRM
    VPN --> PII

    MQ --> ERP
    MQ --> DW
    
    APIM --> GCP_AI
    APIM --> AZURE_AD

    EKS --> APIM`;

  return {
    mermaidCode,
    diagramType: 'Hybrid Cloud Architecture',
    description: `A hybrid architecture combining public cloud scalability with on-premises security for ${domain}. Enables gradual migration while maintaining compliance and leveraging best-of-breed services.`,
    keyComponents: [
      { name: 'Public Cloud (AWS)', purpose: 'Scalable compute and storage for customer-facing workloads' },
      { name: 'Private Cloud', purpose: 'Sensitive data and legacy system hosting' },
      { name: 'VPN/Direct Connect', purpose: 'Secure connectivity between environments' },
      { name: 'API Management', purpose: 'Unified interface for multi-cloud services' },
      { name: 'Message Queue', purpose: 'Async integration with legacy systems' },
      { name: 'Multi-Cloud Services', purpose: 'Best-of-breed capabilities from different providers' },
    ],
  };
}

function generateEdgeComputingDiagram(domain: string, components: string[]) {
  const mermaidCode = `graph TB
    subgraph "Edge Devices"
        IOT1[📱 Mobile Devices]
        IOT2[🚗 Connected Vehicles]
        IOT3[📷 IoT Sensors]
    end

    subgraph "Edge Nodes"
        E1[🖥️ Edge Server 1]
        E2[🖥️ Edge Server 2]
        E3[🖥️ Edge Server 3]
    end

    subgraph "Regional POPs"
        POP1[🌐 POP - Region 1]
        POP2[🌐 POP - Region 2]
    end

    subgraph "Central Cloud"
        LB[⚖️ Global Load Balancer]
        K8S[☸️ Kubernetes Cluster]
        ML[🧠 ML Training]
        DL[(🗄️ Data Lake)]
    end

    subgraph "Edge Processing"
        RT[⚡ Real-time Processing]
        CACHE[💾 Local Cache]
        ML_INF[🤖 ML Inference]
    end

    IOT1 --> E1
    IOT2 --> E2
    IOT3 --> E3

    E1 --> RT
    E2 --> RT
    E3 --> RT
    
    RT --> CACHE
    RT --> ML_INF

    E1 --> POP1
    E2 --> POP1
    E3 --> POP2

    POP1 --> LB
    POP2 --> LB

    LB --> K8S
    K8S --> ML
    K8S --> DL

    ML --> ML_INF`;

  return {
    mermaidCode,
    diagramType: 'Edge Computing Architecture',
    description: `A distributed edge computing architecture for ${domain} with processing at the network edge. Minimizes latency and bandwidth while enabling real-time decision making.`,
    keyComponents: [
      { name: 'Edge Nodes', purpose: 'Local processing near data sources' },
      { name: 'Regional POPs', purpose: 'Aggregation points for edge data' },
      { name: 'ML Inference at Edge', purpose: 'Real-time predictions without cloud roundtrip' },
      { name: 'Local Cache', purpose: 'Reduced latency for frequent data' },
      { name: 'Central Cloud', purpose: 'Model training and long-term storage' },
      { name: 'Global Load Balancer', purpose: 'Traffic distribution across regions' },
    ],
  };
}

function generateCustomDiagram(domain: string, components: string[]) {
  const mermaidCode = `graph TB
    subgraph "Presentation"
        WEB[🌐 Web Client]
        MOB[📱 Mobile Client]
        API[🔌 API Clients]
    end

    subgraph "Gateway"
        GW[🚪 API Gateway]
        AUTH[🔐 Authentication]
    end

    subgraph "Services"
        SVC1[⚙️ Core Service]
        SVC2[⚙️ Supporting Service]
        SVC3[⚙️ Integration Service]
    end

    subgraph "Data"
        DB[(🗄️ Database)]
        CACHE[(⚡ Cache)]
        QUEUE[📨 Message Queue]
    end

    WEB --> GW
    MOB --> GW
    API --> GW
    
    GW --> AUTH
    AUTH --> SVC1
    AUTH --> SVC2
    
    SVC1 --> DB
    SVC1 --> CACHE
    SVC1 --> QUEUE
    
    QUEUE --> SVC3
    SVC3 --> DB`;

  return {
    mermaidCode,
    diagramType: 'Custom Architecture',
    description: `A flexible architecture template for ${domain} that can be customized based on specific requirements.`,
    keyComponents: [
      { name: 'API Gateway', purpose: 'Central entry point for all clients' },
      { name: 'Core Service', purpose: 'Main business logic' },
      { name: 'Database', purpose: 'Persistent data storage' },
      { name: 'Cache', purpose: 'Performance optimization' },
      { name: 'Message Queue', purpose: 'Async processing' },
      { name: 'Integration Service', purpose: 'External system connectivity' },
    ],
  };
}

function getDomainSpecificComponents(domain: string) {
  const components: Record<string, {
    coreService: string;
    coreServiceIcon: string;
    coreLambda: string;
    processLambda: string;
    coreModule: string;
    dataService: string;
    additionalServices: string[];
  }> = {
    'ride-sharing': {
      coreService: 'Ride Service',
      coreServiceIcon: '🚗',
      coreLambda: 'Ride Matching Lambda',
      processLambda: 'Trip Processing Lambda',
      coreModule: 'Ride Module',
      dataService: 'Location Service',
      additionalServices: ['Driver Tracking', 'Route Optimization', 'Surge Pricing'],
    },
    'e-commerce': {
      coreService: 'Order Service',
      coreServiceIcon: '🛒',
      coreLambda: 'Order Processing Lambda',
      processLambda: 'Inventory Lambda',
      coreModule: 'Order Module',
      dataService: 'Inventory Service',
      additionalServices: ['Cart Service', 'Catalog Service', 'Recommendation Engine'],
    },
    'social-media': {
      coreService: 'Feed Service',
      coreServiceIcon: '📰',
      coreLambda: 'Content Lambda',
      processLambda: 'Feed Generation Lambda',
      coreModule: 'Content Module',
      dataService: 'Timeline Service',
      additionalServices: ['Social Graph', 'Content Moderation', 'Trending Service'],
    },
    'fintech': {
      coreService: 'Transaction Service',
      coreServiceIcon: '💰',
      coreLambda: 'Transaction Lambda',
      processLambda: 'Reconciliation Lambda',
      coreModule: 'Transaction Module',
      dataService: 'Ledger Service',
      additionalServices: ['Fraud Detection', 'KYC Service', 'Settlement Engine'],
    },
    'digital-wallet': {
      coreService: 'Wallet Service',
      coreServiceIcon: '👛',
      coreLambda: 'P2P Transfer Lambda',
      processLambda: 'Balance Update Lambda',
      coreModule: 'Wallet Module',
      dataService: 'Ledger Service',
      additionalServices: ['Bill Split Service', 'QR Payment', 'Cashback Engine'],
    },
    'healthcare': {
      coreService: 'Patient Service',
      coreServiceIcon: '🏥',
      coreLambda: 'Appointment Lambda',
      processLambda: 'Records Processing Lambda',
      coreModule: 'Patient Module',
      dataService: 'Records Service',
      additionalServices: ['Prescription Service', 'Lab Results', 'Telemedicine'],
    },
    'messaging': {
      coreService: 'Message Service',
      coreServiceIcon: '💬',
      coreLambda: 'Message Router Lambda',
      processLambda: 'Delivery Lambda',
      coreModule: 'Message Module',
      dataService: 'Presence Service',
      additionalServices: ['Group Chat', 'Media Service', 'End-to-End Encryption'],
    },
    'streaming': {
      coreService: 'Content Service',
      coreServiceIcon: '🎬',
      coreLambda: 'Transcoding Lambda',
      processLambda: 'CDN Optimization Lambda',
      coreModule: 'Streaming Module',
      dataService: 'Catalog Service',
      additionalServices: ['Recommendation Engine', 'DRM Service', 'Watch History'],
    },
    'marketplace': {
      coreService: 'Listing Service',
      coreServiceIcon: '🏪',
      coreLambda: 'Search Index Lambda',
      processLambda: 'Price Matching Lambda',
      coreModule: 'Marketplace Module',
      dataService: 'Seller Service',
      additionalServices: ['Escrow Service', 'Review Aggregator', 'Commission Engine'],
    },
    'iot': {
      coreService: 'Device Service',
      coreServiceIcon: '📡',
      coreLambda: 'Telemetry Lambda',
      processLambda: 'Alert Processing Lambda',
      coreModule: 'Device Module',
      dataService: 'Telemetry Service',
      additionalServices: ['Device Registry', 'OTA Updates', 'Rule Engine'],
    },
    'analytics': {
      coreService: 'Analytics Service',
      coreServiceIcon: '📊',
      coreLambda: 'Data Pipeline Lambda',
      processLambda: 'Aggregation Lambda',
      coreModule: 'Analytics Module',
      dataService: 'Metrics Service',
      additionalServices: ['Dashboard Builder', 'Alert Engine', 'Export Service'],
    },
    'integration': {
      coreService: 'Integration Hub',
      coreServiceIcon: '🔗',
      coreLambda: 'Router Lambda',
      processLambda: 'Transformer Lambda',
      coreModule: 'Integration Module',
      dataService: 'Message Broker',
      additionalServices: ['Content Router', 'Message Filter', 'Aggregator Service'],
    },
  };

  return components[domain] || {
    coreService: 'Core Service',
    coreServiceIcon: '⚙️',
    coreLambda: 'Core Lambda',
    processLambda: 'Processing Lambda',
    coreModule: 'Core Module',
    dataService: 'Data Service',
    additionalServices: ['Support Service', 'Admin Service', 'Config Service'],
  };
}
