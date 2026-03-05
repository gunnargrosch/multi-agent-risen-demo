import { BedrockModel } from '@strands-agents/sdk'

// Each role can be overridden via environment variable
export const COORDINATOR_MODEL = process.env.COORDINATOR_MODEL_ID
  ?? 'global.anthropic.claude-sonnet-4-6'

export const SPECIALIST_MODEL = process.env.SPECIALIST_MODEL_ID
  ?? 'global.anthropic.claude-haiku-4-5-20251001-v1:0'

export const ADVANCED_MODEL = process.env.ADVANCED_MODEL_ID
  ?? 'global.anthropic.claude-sonnet-4-6'

export const createModel = (modelId: string) =>
  new BedrockModel({ modelId })
