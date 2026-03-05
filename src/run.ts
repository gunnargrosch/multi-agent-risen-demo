import { Agent } from '@strands-agents/sdk'
import { createModel, COORDINATOR_MODEL } from './models.js'
import { coordinatorPrompt } from './prompts/coordinator.js'
import { allTools } from './tools/index.js'
import { RoutingHook } from './hooks.js'
import { printHeader, printRecommendation, printSummary } from './report.js'

async function run() {
  const request = process.argv.slice(2).join(' ')

  if (!request) {
    console.error('Usage: npm start "<purchase request>"')
    console.error('Example: npm start "I want to buy a VW Golf"')
    process.exit(1)
  }

  printHeader(request)

  const hook = new RoutingHook()
  const agent = new Agent({
    model: createModel(COORDINATOR_MODEL),
    systemPrompt: coordinatorPrompt,
    tools: allTools,
    hooks: [hook],
    printer: false,
  })

  try {
    const result = await agent.invoke(request)
    printRecommendation(result.toString())
    printSummary(hook.getCalledTools())
  } catch (error) {
    console.error(`Coordinator failed: ${error instanceof Error ? error.message : error}`)
    process.exit(1)
  }
}

run()
