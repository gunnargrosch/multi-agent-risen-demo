# multi-agent-risen-demo

A smart purchasing coordinator built with [Strands Agents SDK](https://github.com/strands-agents/sdk-typescript) and Amazon Bedrock. Demonstrates how RISEN-structured system prompts act as behavioral contracts in a multi-agent system — and how an orchestrator agent uses those contracts to route conditionally to the right specialists.

Blog post: [Building Multi-Agent Systems with RISEN Prompts and Strands Agents](https://dev.to/gunnargrosch/building-multi-agent-systems-with-risen-prompts-and-strands-agents-52bd)

## How it works

Describe what you want to buy in plain text. The Purchasing Coordinator reads your request, decides which specialist agents are needed, and only calls those. Different purchases take different paths.

```bash
npm start "I want to buy a VW Golf, probably a used one"
npm start "I need a 15 inch laptop for work"
npm start "Looking for office space to rent, two-year lease, around 20 people"
```

Each request triggers a different combination of specialists:

| Specialist | When called |
| --- | --- |
| Price Research | Always |
| Financing | Value over $5,000, or financing mentioned |
| Delivery & Logistics | Physical item requiring shipping or installation |
| Risk Assessment | High value, used goods, or risky category |
| Contract Review | Subscription, lease, warranty, or multi-year commitment |

The routing decisions are visible in real-time as the coordinator calls each specialist. A summary at the end shows which agents ran and which were skipped.

## Prerequisites

- An AWS account with Amazon Bedrock access to the following models (or configure alternatives via environment variables):
  - **Claude Sonnet 4.6** — coordinator and advanced specialists
  - **Claude Haiku 4.5** — standard specialists
- Node.js 20+
- AWS credentials configured (`AWS_PROFILE` or default)

## Getting started

```bash
git clone https://github.com/gunnargrosch/multi-agent-risen-demo.git
cd multi-agent-risen-demo
npm install
npm start "I want to buy a VW Golf, probably a used one"
```

## Model configuration

Different agents use different models based on their role. Defaults are set in `src/models.ts` and can be overridden with environment variables:

| Role | Default | Environment variable |
| --- | --- | --- |
| Coordinator | Claude Sonnet 4.6 | `COORDINATOR_MODEL_ID` |
| Specialists | Claude Haiku 4.5 | `SPECIALIST_MODEL_ID` |
| Risk Assessment | Claude Sonnet 4.6 | `ADVANCED_MODEL_ID` |

```bash
# Example: use Opus for the coordinator
COORDINATOR_MODEL_ID=global.anthropic.claude-opus-4-6-v1 npm start "I want to buy a VW Golf"
```

## Testing

```bash
npm test                 # Unit tests (hooks, specialist invocation, price snapshot I/O)
npm run eval:routing     # Routing eval — tests coordinator with stubbed specialist tools
```

## Project structure

```text
src/
  models.ts              # Model configuration — three tiers with env var overrides
  prompts/
    coordinator.ts       # Orchestrator RISEN prompt — routing logic lives in Steps
    price-research.ts    # Always-on specialist
    financing.ts         # Conditional specialist
    delivery.ts          # Conditional specialist
    risk-assessment.ts   # Conditional specialist
    contract-review.ts   # Conditional specialist
  tools/
    create-specialist-agent.ts      # Shared helper — model selection, timeout, invocation
    create-specialist-agent.test.ts # Invocation, model override, error propagation tests
    save-price-snapshot.ts          # Sub-agent tool — writes price data to purchase-log.json
    save-price-snapshot.test.ts     # File I/O, append, timestamp, error tests
    research-prices.ts   # Wraps Price Research Agent as tool()
    evaluate-financing.ts
    plan-delivery.ts
    assess-risk.ts
    review-contract.ts
    index.ts             # Tool registry and display names
  hooks.ts               # BeforeToolCallEvent hook — prints routing decisions in real-time
  hooks.test.ts          # Hook tracking, filtering, isolation tests
  report.ts              # Terminal formatting and summary block
  run.ts                 # Entry point — reads free text from argv
  eval-routing.ts        # Routing eval — coordinator with stubbed tools
```

## The RISEN connection

Each specialist agent has a RISEN-structured system prompt. The key insight: the Narrowing section of each specialist prevents it from doing another agent's job, and the Expectation section defines what it returns — which becomes what the coordinator reads when synthesizing.

The coordinator's Steps section IS the routing logic. Read `src/prompts/coordinator.ts` to see how the conditional routing is expressed as plain English instructions, not code.

## Design decisions

**Agents as tools.** Each specialist is wrapped using the `tool()` function from the Strands SDK and passed to the coordinator via `tools: allTools`. No built-in A2A API is needed — the SDK calls the tool callbacks when the coordinator decides to invoke a specialist.

**Hooks for observability.** A `BeforeToolCallEvent` hook attached to the coordinator prints each routing decision as it happens. This makes the conditional routing visible without any changes to the core logic.

**Free text input.** The coordinator receives natural language and infers category, value, and circumstances. No predefined scenarios or structured input required.

**Sub-agent tools.** The Price Research specialist has its own tool (`save_price_snapshot`) that writes structured price data to a local JSON file. This shows that specialists can have their own tools — scoped to the specialist, invisible to the coordinator.

**Per-agent model selection.** Different agents use different models based on their role. The coordinator and Risk Assessment use Sonnet 4.6 for stronger reasoning, while standard specialists use Haiku 4.5 for speed. See `src/models.ts` for configuration.

## License

MIT
