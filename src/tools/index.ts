import { researchPrices } from './research-prices.js'
import { evaluateFinancing } from './evaluate-financing.js'
import { planDelivery } from './plan-delivery.js'
import { assessRisk } from './assess-risk.js'
import { reviewContract } from './review-contract.js'

export { researchPrices, evaluateFinancing, planDelivery, assessRisk, reviewContract }

const toolRegistry = [
  { tool: researchPrices, displayName: 'Price Research' },
  { tool: evaluateFinancing, displayName: 'Financing' },
  { tool: planDelivery, displayName: 'Delivery & Logistics' },
  { tool: assessRisk, displayName: 'Risk Assessment' },
  { tool: reviewContract, displayName: 'Contract Review' },
]

export const allTools = toolRegistry.map(({ tool }) => tool)

export const allToolNames: Record<string, string> = Object.fromEntries(
  toolRegistry.map(({ tool, displayName }) => [tool.name, displayName])
)
