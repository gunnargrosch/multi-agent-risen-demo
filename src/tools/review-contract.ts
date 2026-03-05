import { tool } from '@strands-agents/sdk'
import { z } from 'zod'
import { contractReviewPrompt } from '../prompts/contract-review.js'
import { invokeSpecialist } from './create-specialist-agent.js'

export const reviewContract = tool({
  name: 'review_contract',
  description: 'Reviews contractual terms, highlights unfavorable clauses, and identifies negotiation points and deal-breakers.',
  inputSchema: z.object({
    item: z.string().describe('What is being purchased'),
    commitmentType: z
      .string()
      .describe('Type of commitment: subscription, lease, warranty, service contract, etc.'),
    commitmentContext: z.string().optional().describe('Any contract details mentioned'),
  }),
  callback: async (input) => invokeSpecialist(contractReviewPrompt, input),
})
