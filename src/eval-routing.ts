/**
 * Routing evaluation — tests that the coordinator calls the right specialists
 * for different purchase requests.
 *
 * Specialist tools are replaced with stubs that return immediately. The
 * coordinator still runs against the real LLM, so this tests the RISEN Steps
 * routing logic directly without paying for five specialist invocations per case.
 */

import { Agent, tool } from '@strands-agents/sdk'
import { z } from 'zod'
import { createModel, COORDINATOR_MODEL } from './models.js'
import { coordinatorPrompt } from './prompts/coordinator.js'
import { RoutingHook } from './hooks.js'
import { allToolNames } from './tools/index.js'

const PASS = '\x1b[32mPASS\x1b[0m'
const FAIL = '\x1b[31mFAIL\x1b[0m'
const BOLD = '\x1b[1m'
const DIM = '\x1b[2m'
const RESET = '\x1b[0m'
const SEP = '─'.repeat(60)

// Stub versions of each specialist tool — same name and schema, no LLM call
const stubTools = Object.keys(allToolNames).map((name) =>
  tool({
    name,
    description: `Stub for ${name}`,
    inputSchema: z.object({ item: z.string() }).passthrough(),
    callback: async () => `[stub response from ${name}]`,
  })
)

interface RoutingCase {
  name: string
  request: string
  shouldCall: string[]
  shouldSkip: string[]
}

const cases: RoutingCase[] = [
  {
    name: 'Budget laptop',
    request: 'I need a 15 inch laptop for work, budget around $1,000',
    shouldCall: ['research_prices', 'plan_delivery'],
    shouldSkip: ['evaluate_financing', 'assess_risk', 'review_contract'],
  },
  {
    name: 'Used car with financing',
    request: 'I want to buy a used VW Golf, probably need a loan',
    shouldCall: ['research_prices', 'evaluate_financing', 'assess_risk', 'plan_delivery'],
    shouldSkip: ['review_contract'],
  },
  {
    name: 'Office lease',
    // High-value lease: financing and risk thresholds both exceeded, delivery skipped
    request: 'Looking for office space to rent, two-year lease, around 20 people',
    shouldCall: ['research_prices', 'evaluate_financing', 'review_contract', 'assess_risk'],
    shouldSkip: ['plan_delivery'],
  },
  {
    name: 'SaaS subscription',
    // Digital product: delivery should not be called regardless of value
    request: 'Annual subscription to a project management tool, 50 seats',
    shouldCall: ['research_prices', 'review_contract'],
    shouldSkip: ['plan_delivery'],
  },
]

async function runCase(testCase: RoutingCase): Promise<{ passed: boolean }> {
  console.log(`\n${SEP}`)
  console.log(`${BOLD}${testCase.name}${RESET}`)
  console.log(`${DIM}"${testCase.request}"${RESET}`)
  console.log(SEP)

  const hook = new RoutingHook()
  const agent = new Agent({
    model: createModel(COORDINATOR_MODEL),
    systemPrompt: coordinatorPrompt,
    tools: stubTools,
    hooks: [hook],
    printer: false,
  })

  try {
    await agent.invoke(testCase.request)
  } catch (error) {
    console.log(`${FAIL} Coordinator error: ${error instanceof Error ? error.message : error}`)
    return { passed: false }
  }

  const called = hook.getCalledTools()
  let passed = true

  for (const tool of testCase.shouldCall) {
    const ok = called.includes(tool)
    const label = allToolNames[tool] ?? tool
    console.log(`  ${ok ? PASS : FAIL} called ${label}`)
    if (!ok) passed = false
  }

  for (const tool of testCase.shouldSkip) {
    const ok = !called.includes(tool)
    const label = allToolNames[tool] ?? tool
    console.log(`  ${ok ? PASS : FAIL} skipped ${label}`)
    if (!ok) passed = false
  }

  return { passed }
}

async function runRoutingEval() {
  console.log('='.repeat(60))
  console.log(`${BOLD}ROUTING EVAL${RESET}`)
  console.log(`Coordinator: ${COORDINATOR_MODEL}`)
  console.log(`Test cases: ${cases.length} (specialist tools stubbed)`)
  console.log('='.repeat(60))

  const results = await Promise.all(cases.map(runCase))

  const passed = results.filter((r) => r.passed).length
  const total = results.length

  console.log(`\n${'='.repeat(60)}`)
  console.log(`${BOLD}RESULT: ${passed}/${total} routing cases passed${RESET}`)
  console.log('='.repeat(60) + '\n')

  if (passed < total) process.exit(1)
}

runRoutingEval()
