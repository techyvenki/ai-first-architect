# AI-First-Architecture-System

> **Transform your app idea into production-ready architecture in seconds.**

[![Mastra Framework](https://img.shields.io/badge/Built%20with-Mastra%20AI-blue)](https://mastra.ai/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/license-ISC-green)](LICENSE)

## What Does This Do?

You describe your application in plain English. The AI analyzes it and gives you **two complete architectural blueprints** to choose from—with diagrams, cost estimates, and a clear recommendation.

### The Problem

Designing system architecture is hard. You need to consider:
- How many users will you have?
- What databases should you use?
- Should you go serverless or use Kubernetes?
- What will it cost?
- How big a team do you need?

### The Solution

This AI agent does the heavy lifting. Give it a requirement like:

```
"A ride-sharing app for 100k daily users"
```

And it returns:

✅ **Two distinct architectures** (e.g., Serverless vs. Microservices)  
✅ **Visual diagrams** (Mermaid.js code you can render)  
✅ **Trade-off comparison** (scalability, cost, complexity, team size)  
✅ **Cost estimates** (monthly infrastructure costs)  
✅ **Clear recommendation** (which to choose and why)

---

## 🎯 Mastra AI Features Used

This project showcases **8 core Mastra AI framework features**:

### 1. 🤖 **Agents** (`@mastra/core/agent`)
Intelligent AI agents that understand requirements and orchestrate tool calls.

```typescript
import { Agent } from '@mastra/core/agent';

export const architectureAgent = new Agent({
  id: 'architecture-agent',
  name: 'Architecture Advisor',
  instructions: `You are an expert cloud architect...`,
  model: 'google/gemini-2.5-pro', // or Ollama for local
  tools: { analyzeRequirements, generateDiagram, compareArchitectures },
  memory: new Memory(), // Conversation memory
});
```

**What it does:** The agent receives natural language requirements, decides which tools to call, processes results, and generates human-friendly responses.

---

### 2. 🔧 **Tools** (`@mastra/core/tools`)
Reusable, typed functions that agents can invoke with structured inputs/outputs.

```typescript
import { createTool } from '@mastra/core/tools';

export const architectureAnalysisTool = createTool({
  id: 'architectureAnalysisTool',
  description: 'Analyzes requirements to extract domain, features, and scale',
  inputSchema: z.object({ requirement: z.string() }),
  outputSchema: analysisOutputSchema,
  execute: async ({ requirement }) => {
    return analyzeRequirement(requirement);
  },
});
```

**Tools in this project:**
| Tool | Purpose |
|------|---------|
| `analyzeRequirementsTool` | Parses requirements → domain, features, scale |
| `generateServerlessDiagramTool` | Creates AWS Lambda + EventBridge architecture |
| `generateMicroservicesDiagramTool` | Creates K8s + Istio architecture |
| `compareArchitecturesTool` | Side-by-side trade-off analysis |
| `generateSummaryTool` | Executive summary with recommendations |

---

### 3. 🔄 **Workflows** (`@mastra/core/workflows`)
Multi-step pipelines with typed inputs/outputs between steps.

```typescript
import { createStep, createWorkflow } from '@mastra/core/workflows';

const analyzeStep = createStep({
  id: 'analyze',
  inputSchema: z.object({ requirement: z.string() }),
  outputSchema: analysisResultSchema,
  execute: async ({ inputData, mastra }) => {
    // Step 1: Analyze requirements
  },
});

export const architectureWorkflow = createWorkflow({
  id: 'architectureWorkflow',
  inputSchema: requirementInputSchema,
  outputSchema: finalOutputSchema,
})
  .then(analyzeStep)
  .then(generateDiagramsStep)
  .then(compareStep)
  .then(generateReportStep)
  .commit();
```

**Benefits:**
- Type-safe data flow between steps
- Built-in error handling and retries
- Parallel execution where possible
- Tracing and debugging support

---

### 4. 📊 **Scorers/Evaluations** (`@mastra/evals`)
Quality metrics for agent responses with LLM-as-judge pattern.

```typescript
import { createScorer } from '@mastra/core/evals';

export const diagramQualityScorer = createScorer({
  id: 'diagram-quality-scorer',
  name: 'Diagram Quality',
  description: 'Evaluates Mermaid.js diagram correctness',
  type: 'agent',
  judge: {
    model: 'google/gemini-2.5-pro',
    instructions: 'You are an expert evaluator of diagrams...',
  },
})
  .preprocess(({ run }) => extractInput(run))
  .analyze({ outputSchema: qualitySchema, createPrompt })
  .generateScore(({ results }) => calculateScore(results))
  .generateReason(({ results, score }) => explainScore(results, score));
```

**Scorers in this project:**
| Scorer | What it Measures |
|--------|------------------|
| `completenessScorer` | Does the response address all requirements? |
| `diagramQualityScorer` | Is the Mermaid syntax correct? |
| `tradeOffAnalysisScorer` | Are trade-offs fairly evaluated? |
| `domainRelevanceScorer` | Does it use domain-specific components? |

---

### 5. 🧠 **Memory** (`@mastra/memory`)
Persistent conversation history for multi-turn interactions.

```typescript
import { Memory } from '@mastra/memory';

const agent = new Agent({
  memory: new Memory(), // Remembers conversation context
});
```

**Enables:**
- Follow-up questions ("Now show me the Kubernetes version")
- Context retention ("Add payment processing to that design")
- Session persistence across page reloads

---

### 6. 💾 **Storage** (`@mastra/libsql`)
SQLite-based persistence for traces, threads, and data.

```typescript
import { LibSQLStore } from '@mastra/libsql';

const mastra = new Mastra({
  storage: new LibSQLStore({
    id: "mastra-storage",
    url: "file:./mastra.db", // Local SQLite file
  }),
});
```

**Persists:**
- Agent conversation threads
- Workflow execution history
- Trace data for debugging
- Scorer evaluation results

---

### 7. 📈 **Observability** (`@mastra/observability`)
OpenTelemetry-based tracing with sensitive data filtering.

```typescript
import { Observability, DefaultExporter, CloudExporter, SensitiveDataFilter } from '@mastra/observability';

const mastra = new Mastra({
  observability: new Observability({
    configs: {
      default: {
        serviceName: 'mastra',
        exporters: [
          new DefaultExporter(),  // Traces to Mastra Studio
          new CloudExporter(),    // Traces to Mastra Cloud
        ],
        spanOutputProcessors: [
          new SensitiveDataFilter(), // Redacts passwords, tokens, keys
        ],
      },
    },
  }),
});
```

**Monitoring features:**
- End-to-end request tracing
- Tool call latency metrics
- LLM token usage tracking
- Error rate monitoring
- Automatic PII redaction

---

### 8. 📝 **Logging** (`@mastra/loggers`)
Structured logging with Pino for debugging and audit trails.

```typescript
import { PinoLogger } from '@mastra/loggers';

const mastra = new Mastra({
  logger: new PinoLogger({
    name: 'Mastra',
    level: 'info', // debug, info, warn, error
  }),
});
```

---

## 📊 Monitoring & Observability

### Mastra Studio (Built-in Dashboard)

Access at **http://localhost:4111** when running the dev server:

```
┌─────────────────────────────────────────────────────────────┐
│  MASTRA STUDIO                                              │
├──────────────────┬──────────────────────────────────────────┤
│ 🤖 Agents        │  architectureAgent                       │
│                  │  architectureAgentDemo                   │
│                  │  architectureAgentLocal                  │
├──────────────────┼──────────────────────────────────────────┤
│ 🔄 Workflows     │  architectureWorkflow                    │
│                  │  completeArchitectureWorkflow            │
├──────────────────┼──────────────────────────────────────────┤
│ 📊 Traces        │  View all API calls, tool invocations    │
│                  │  Token usage, latency, errors            │
├──────────────────┼──────────────────────────────────────────┤
│ 📈 Evaluations   │  Scorer results over time                │
│                  │  Quality trends, regression detection    │
└──────────────────┴──────────────────────────────────────────┘
```

### Trace Visualization

Every agent interaction creates a trace:

```
[Trace: req-12345]
├── 📥 Input: "A ride-sharing app for 100k users"
├── 🔧 Tool: analyzeRequirementsTool (45ms)
│   └── Output: { domain: "ride-sharing", scale: "large" }
├── 🔧 Tool: generateServerlessDiagramTool (120ms)
│   └── Output: { mermaidCode: "graph TB..." }
├── 🔧 Tool: generateMicroservicesDiagramTool (115ms)
│   └── Output: { mermaidCode: "graph TB..." }
├── 🔧 Tool: compareArchitecturesTool (85ms)
│   └── Output: { recommendation: "Serverless" }
├── 🤖 LLM: gemini-2.5-pro (1.2s, 2500 tokens)
└── 📤 Output: "Based on your requirements..."
```

### Sensitive Data Protection

The `SensitiveDataFilter` automatically redacts:
- API keys and tokens
- Passwords and secrets
- Credit card numbers
- Personal identifiable information (PII)

---

## 🔄 Mastra vs LangChain/LangGraph/LangSmith

### Feature Comparison

| Feature | **Mastra** | **LangChain** | **LangGraph** | **LangSmith** |
|---------|-----------|---------------|---------------|---------------|
| **Primary Focus** | Full-stack AI apps | LLM chains/pipelines | State machines | Monitoring only |
| **Type Safety** | ✅ Native TypeScript | ❌ Python-first, TS port | ❌ Python only | N/A |
| **Agent Framework** | ✅ Built-in | ✅ Built-in | ❌ Manual | N/A |
| **Tool System** | ✅ Zod schemas | ⚠️ JSON schemas | ⚠️ Manual typing | N/A |
| **Workflows** | ✅ DAG + Sequential | ⚠️ LCEL chains | ✅ State graphs | N/A |
| **Memory** | ✅ Built-in | ⚠️ External packages | ❌ Manual | N/A |
| **Observability** | ✅ Built-in OpenTelemetry | ❌ Requires LangSmith | ❌ Requires LangSmith | ✅ Core feature |
| **Evaluations** | ✅ Built-in scorers | ❌ Requires LangSmith | ❌ Requires LangSmith | ✅ Core feature |
| **Storage** | ✅ LibSQL built-in | ❌ External | ❌ External | N/A |
| **Dev Studio** | ✅ Mastra Studio | ❌ None | ❌ None | ✅ Web UI |
| **Local LLM Support** | ✅ Ollama native | ⚠️ Separate package | ⚠️ Separate setup | N/A |
| **MCP Protocol** | ✅ Native support | ❌ Not supported | ❌ Not supported | N/A |
| **Deployment** | ✅ Single package | ⚠️ Multiple packages | ⚠️ With LangChain | N/A |
| **Learning Curve** | 🟢 Low | 🟡 Medium | 🔴 High | 🟢 Low |

### Why Mastra is Different

#### 1. **All-in-One Framework**
```
LangChain + LangGraph + LangSmith + Memory + Vector DB = 5 packages
Mastra = 1 package with everything built-in
```

#### 2. **TypeScript-First Design**
```typescript
// Mastra: Full type safety
const tool = createTool({
  inputSchema: z.object({ query: z.string() }),
  outputSchema: z.object({ results: z.array(z.string()) }),
  execute: async ({ query }) => { /* fully typed */ }
});

// LangChain: Runtime JSON schemas
const tool = new StructuredTool({
  schema: { type: "object", properties: { query: { type: "string" } } }
});
```

#### 3. **Simpler Agent Definition**
```typescript
// Mastra: Declarative
const agent = new Agent({
  model: 'google/gemini-2.5-pro',
  tools: { myTool },
  memory: new Memory(),
});

// LangChain: Imperative chains
const agent = AgentExecutor.from_agent_and_tools(
  initialize_agent(llm, tools, agent_type),
  tools,
  memory=ConversationBufferMemory()
);
```

#### 4. **Built-in Observability**
```typescript
// Mastra: Zero config
const mastra = new Mastra({ observability: new Observability() });
// Traces appear in Mastra Studio automatically

// LangChain: Requires LangSmith setup
// Set LANGCHAIN_TRACING_V2=true
// Set LANGCHAIN_API_KEY=...
// Configure callbacks in every chain
```

#### 5. **Local LLM Support**
```typescript
// Mastra: Native Ollama support
const agent = new Agent({
  model: ollama('llama3.1:8b'), // Just works
});

// LangChain: Separate package
from langchain_community.llms import Ollama
llm = Ollama(model="llama3.1:8b")
# Different API than cloud models
```

### When to Use What

| Use Case | Best Choice | Why |
|----------|-------------|-----|
| **New TypeScript AI project** | **Mastra** | Native TS, all-in-one, fast to start |
| **Existing Python codebase** | LangChain | Mature Python ecosystem |
| **Complex state machines** | LangGraph | Purpose-built for FSM |
| **Just need monitoring** | LangSmith | Best standalone monitoring |
| **Local/offline AI apps** | **Mastra** | Best Ollama integration |
| **Claude Desktop integration** | **Mastra** | Native MCP support |
| **Production enterprise** | Either | Both are production-ready |

---

## Quick Example

**Input:**
```
A ride-sharing app for 100k daily users with real-time tracking and payments
```

**Output:**

### Architecture 1: Serverless Event-Driven
- **Cost:** $1,500-6,000/month
- **Team:** 2-5 developers
- **Time to MVP:** 2-4 weeks
- **Best for:** Startups, variable traffic, cost optimization

```mermaid
graph TB
    subgraph "Clients"
        Mobile[📱 Mobile App]
        Web[🌐 Web App]
    end
    
    subgraph "AWS Serverless"
        API[🚪 API Gateway]
        Auth[⚡ Auth Lambda]
        Ride[⚡ Ride Lambda]
        Match[⚡ Matching Lambda]
    end
    
    subgraph "Events"
        EB[📨 EventBridge]
        SQS[📬 SQS Queue]
    end
    
    subgraph "Data"
        DDB[(🗄️ DynamoDB)]
        Redis[(⚡ ElastiCache)]
    end
    
    Mobile --> API
    Web --> API
    API --> Auth --> Ride
    Ride --> EB --> SQS --> Match
    Ride --> DDB
    Ride --> Redis
```

### Architecture 2: Microservices on Kubernetes
- **Cost:** $9,000-30,000/month
- **Team:** 8-15 developers + DevOps
- **Time to MVP:** 2-4 months
- **Best for:** Large teams, complex domains, multi-cloud

```mermaid
graph TB
    subgraph "Ingress"
        LB[⚖️ Load Balancer]
        Istio[🕸️ Service Mesh]
    end
    
    subgraph "Services"
        User[👤 User Service]
        Ride[🚗 Ride Service]
        Payment[💳 Payment Service]
        Location[📍 Location Service]
    end
    
    subgraph "Messaging"
        Kafka[📨 Kafka]
    end
    
    subgraph "Databases"
        PG[(🐘 PostgreSQL)]
        Mongo[(🍃 MongoDB)]
        Redis[(⚡ Redis)]
    end
    
    LB --> Istio
    Istio --> User & Ride & Payment & Location
    Ride --> Kafka
    Kafka --> Location
    User --> PG
    Ride --> Mongo
    Location --> Redis
```

### Trade-off Matrix

| Dimension | Serverless | Microservices |
|-----------|-----------|---------------|
| Scalability | ⭐⭐⭐⭐⭐ (9/10) | ⭐⭐⭐⭐⭐ (9/10) |
| Cost Efficiency | ⭐⭐⭐⭐ (8/10) | ⭐⭐⭐ (5/10) |
| Time to Market | ⭐⭐⭐⭐⭐ (9/10) | ⭐⭐⭐ (5/10) |
| Operational Complexity | ⭐⭐ (3/10) | ⭐⭐⭐⭐ (8/10) |
| Vendor Lock-in | ⭐⭐⭐⭐ (7/10) | ⭐⭐ (3/10) |

### 💡 Recommendation: **Serverless Event-Driven**

For a ride-sharing app at 100k daily users, serverless provides the best balance of cost and scalability.

---

## Supported Domains

The AI recognizes and optimizes for these application types:

| Domain | Special Considerations |
|--------|----------------------|
| 🚗 **Ride-sharing** | Real-time GPS, driver matching, surge pricing |
| 🛒 **E-commerce** | Inventory, payments, order management |
| 💰 **Fintech** | PCI-DSS, transactions, fraud detection |
| 👛 **Digital Wallet** | P2P transfers, QR payments, bill splitting |
| 🏥 **Healthcare** | HIPAA compliance, patient data security |
| 💬 **Social/Messaging** | Real-time feeds, notifications, presence |
| 🎬 **Streaming** | CDN, adaptive bitrate, DRM |
| 📡 **IoT** | Device management, telemetry, edge processing |
| 🔗 **Integration/EIP** | Message routing, transformation, orchestration |
| 📊 **Analytics** | Data pipelines, dashboards, aggregation |
| 🏪 **Marketplace** | Listings, escrow, commission |

---

## Getting Started

### Prerequisites
- Node.js >= 22.13.0
- **Either:** Google AI API key ([Get one here](https://makersuite.google.com/app/apikey))
- **Or:** Ollama installed locally ([Download here](https://ollama.ai))

### Installation

```bash
git clone https://github.com/techyvenki/ai-first-architect.git
cd ai-first-architect
npm install
```

### Configure Environment

```bash
cp .env.example .env
```

#### Option 1: Use Google Gemini (Cloud)
```env
GOOGLE_GENERATIVE_AI_API_KEY=your_api_key_here
USE_LOCAL_LLM=false
```

#### Option 2: Use Ollama (Local - Free!)
```bash
# Install Ollama from https://ollama.ai, then:
ollama pull qwen2.5:14b
ollama serve
```

```env
USE_LOCAL_LLM=true
```

> 💡 **Tip:** If Google quota is exceeded, just set `USE_LOCAL_LLM=true`!

### Run

```bash
npm run dev
```

- **Mastra Studio:** http://localhost:4111
- **Demo UI:** Open `demo-ui.html` in browser

---

## Test Prompts to Try

```
A ride-sharing app for 100k daily users
```

```
An e-commerce marketplace with 1M products and 50k daily orders
```

```
A telemedicine platform for 50k patients with video consultations
```

```
A social media app for 10M users with real-time feeds
```

```
Integration service which follows EIP patterns
```

```
An IoT platform processing 10M sensor readings per minute
```

---

## Project Structure

```
ai-first-architect/
├── src/mastra/
│   ├── index.ts                      ← Mastra instance with all features
│   ├── agents/
│   │   ├── architecture-agent.ts     ← Main AI agent
│   │   ├── architecture-agent-demo.ts ← Demo agent with 5 tools
│   │   └── architecture-agent-local.ts ← Ollama-only agent
│   ├── tools/
│   │   ├── architecture-analysis-tool.ts   ← Requirement parsing
│   │   ├── mermaid-diagram-tool.ts         ← Diagram generation
│   │   ├── architecture-comparison-tool.ts ← Trade-off analysis
│   │   └── demo-tools.ts                   ← Step-by-step demo tools
│   ├── workflows/
│   │   └── architecture-workflow.ts  ← Multi-step pipeline
│   └── scorers/
│       └── architecture-scorer.ts    ← Quality evaluations
├── demo-ui.html                      ← Google Cloud styled demo UI
└── package.json
```

---

## Built With

- **[Mastra AI Framework](https://mastra.ai/)** - Agent orchestration, tools, workflows, observability
- **[Google Gemini](https://ai.google.dev/)** - Cloud AI model
- **[Ollama](https://ollama.ai/)** - Local AI model support
- **[Mermaid.js](https://mermaid.js.org/)** - Diagram rendering
- **[Zod](https://zod.dev/)** - TypeScript-first schema validation

---

## License

ISC License

---

## Author

**Venki** - [GitHub](https://github.com/techyvenki)

Built with ❤️ using Mastra AI Framework
