/**
 * Architecture Analysis API
 * 
 * This provides a simple endpoint to run the complete architecture analysis
 * with all tools executed in sequence.
 * 
 * Usage:
 *   POST /api/analyze
 *   Body: { "requirement": "...", "expectedUsers": 100000 }
 */

import { runCompleteArchitectureAnalysis } from '../agents/architecture-agent-orchestrator';

export async function handleAnalyzeRequest(req: Request): Promise<Response> {
  try {
    const body = await req.json();
    const { requirement, expectedUsers = 100000 } = body;

    if (!requirement) {
      return new Response(
        JSON.stringify({ error: 'Missing requirement field' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    console.log('📥 Received analysis request:', requirement);

    const result = await runCompleteArchitectureAnalysis(requirement, expectedUsers);

    return new Response(
      JSON.stringify({
        success: true,
        requirement,
        analysis: result.analysis,
        serverless: result.serverlessDiagram,
        microservices: result.microservicesDiagram,
        comparison: result.comparison,
        summary: result.summary,
        htmlReport: result.htmlReport,
      }),
      { 
        status: 200, 
        headers: { 'Content-Type': 'application/json' } 
      }
    );
  } catch (error: any) {
    console.error('❌ Analysis error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}

/**
 * Quick test function - run this directly
 */
export async function testAnalysis() {
  console.log('🧪 Running test analysis...\n');
  
  const result = await runCompleteArchitectureAnalysis(
    'A ride-sharing app for 100k daily users with real-time driver tracking and payment processing',
    100000
  );

  console.log('\n' + '='.repeat(80));
  console.log('SUMMARY:');
  console.log('='.repeat(80));
  console.log(result.summary);

  return result;
}
