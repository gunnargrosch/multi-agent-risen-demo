import { tool } from '@strands-agents/sdk'
import { z } from 'zod'
import { riskAssessmentPrompt } from '../prompts/risk-assessment.js'
import { invokeSpecialist } from './create-specialist-agent.js'
import { ADVANCED_MODEL } from '../models.js'

export const assessRisk = tool({
  name: 'assess_risk',
  description: 'Identifies purchase risks, recommends due diligence steps, and estimates realistic total cost of ownership.',
  inputSchema: z.object({
    item: z.string().describe('What is being purchased'),
    condition: z.enum(['new', 'used', 'refurbished', 'unknown']).describe('Item condition'),
    estimatedValue: z.string().describe('Estimated purchase price or range'),
    riskContext: z.string().optional().describe('Any risk-related details mentioned'),
  }),
  callback: async (input) =>
    invokeSpecialist(riskAssessmentPrompt, input, { modelId: ADVANCED_MODEL }),
})
