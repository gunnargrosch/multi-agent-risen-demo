import { tool } from '@strands-agents/sdk'
import { z } from 'zod'
import { deliveryPrompt } from '../prompts/delivery.js'
import { invokeSpecialist } from './create-specialist-agent.js'

export const planDelivery = tool({
  name: 'plan_delivery',
  description: 'Plans delivery logistics, identifies setup and installation requirements, and covers inspection and ongoing maintenance.',
  inputSchema: z.object({
    item: z.string().describe('What is being purchased'),
    deliveryContext: z.string().optional().describe('Any delivery or location details mentioned'),
  }),
  callback: async (input) => invokeSpecialist(deliveryPrompt, input),
})
