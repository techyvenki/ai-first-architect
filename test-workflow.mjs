// Direct tool orchestration test (bypassing workflow framework issues)
import { runCompleteArchitectureAnalysis } from './src/mastra/index.ts';

console.log('🚀 Starting Complete Architecture Analysis Test');
console.log('=' .repeat(60));

const testInput = {
  requirement: "Build a real-time ride-sharing application like Uber with driver matching, fare calculation, and live tracking",
  expectedUsers: 500000
};

console.log('\n📋 Input:');
console.log(`   Requirement: ${testInput.requirement}`);
console.log(`   Expected Users: ${testInput.expectedUsers.toLocaleString()}`);

try {
  console.log('\n⏳ Executing full analysis with all 4 tools...');
  console.log('   1️⃣  architectureAnalysisTool');
  console.log('   2️⃣  mermaidDiagramTool (Serverless)');
  console.log('   3️⃣  mermaidDiagramTool (Microservices)');
  console.log('   4️⃣  architectureComparisonTool');
  console.log('\n');

  const result = await runCompleteArchitectureAnalysis(
    testInput.requirement,
    testInput.expectedUsers
  );
  
  console.log('\n' + '=' .repeat(60));
  console.log('✅ Analysis Completed!');
  console.log('=' .repeat(60));
  
  // Display detailed results
  console.log('\n📊 ANALYSIS RESULT:');
  console.log(JSON.stringify(result.analysis, null, 2));
  
  console.log('\n☁️ SERVERLESS DIAGRAM:');
  if (result.serverlessDiagram?.mermaidCode) {
    console.log('```mermaid');
    console.log(result.serverlessDiagram.mermaidCode);
    console.log('```');
  } else {
    console.log(JSON.stringify(result.serverlessDiagram, null, 2));
  }
  
  console.log('\n🐳 MICROSERVICES DIAGRAM:');
  if (result.microservicesDiagram?.mermaidCode) {
    console.log('```mermaid');
    console.log(result.microservicesDiagram.mermaidCode);
    console.log('```');
  } else {
    console.log(JSON.stringify(result.microservicesDiagram, null, 2));
  }
  
  console.log('\n⚖️ COMPARISON:');
  console.log(JSON.stringify(result.comparison, null, 2));
  
  console.log('\n📊 SUMMARY:');
  console.log(result.summary);

} catch (error) {
  console.error('\n❌ Analysis failed:', error.message);
  console.error('\nFull error:', error);
}
