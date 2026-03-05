import { tool } from '@strands-agents/sdk'
import { z } from 'zod'
import { financingPrompt } from '../prompts/financing.js'
import { invokeSpecialist } from './create-specialist-agent.js'

export const evaluateFinancing = tool({
  name: 'evaluate_financing',
  description: 'Analyzes financing options, estimates monthly payments and total cost, and identifies unfavorable terms.',
  inputSchema: z.object({
    item: z.string().describe('What is being purchased'),
    estimatedValue: z.string().describe('Estimated purchase price or range'),
    financingContext: z.string().optional().describe('Any financing details mentioned'),
  }),
  callback: async (input) => invokeSpecialist(financingPrompt, input),
})
