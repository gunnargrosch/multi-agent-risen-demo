import { tool } from '@strands-agents/sdk'
import { z } from 'zod'
import { priceResearchPrompt } from '../prompts/price-research.js'
import { invokeSpecialist } from './create-specialist-agent.js'
import { savePriceSnapshot } from './save-price-snapshot.js'

export const researchPrices = tool({
  name: 'research_prices',
  description: 'Researches market pricing, compares options across price tiers, and assesses fair value for a purchase.',
  inputSchema: z.object({
    item: z.string().describe('What is being purchased'),
    requirements: z.string().describe('Key requirements or specifications'),
    budget: z.string().optional().describe('Budget range if mentioned'),
  }),
  callback: async (input) =>
    invokeSpecialist(priceResearchPrompt, input, { tools: [savePriceSnapshot] }),
})
