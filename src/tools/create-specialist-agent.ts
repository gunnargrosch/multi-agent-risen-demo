import { Agent } from '@strands-agents/sdk'
import type { ToolList } from '@strands-agents/sdk'
import { createModel, SPECIALIST_MODEL } from '../models.js'

const SPECIALIST_TIMEOUT_MS = 60_000

export interface SpecialistOptions {
  tools?: ToolList
  modelId?: string
}

export async function invokeSpecialist(
  systemPrompt: string,
  input: Record<string, unknown>,
  options?: SpecialistOptions
): Promise<string> {
  const agent = new Agent({
    model: createModel(options?.modelId ?? SPECIALIST_MODEL),
    systemPrompt,
    tools: options?.tools,
    printer: false,
  })

  let timeoutId: ReturnType<typeof setTimeout> | undefined

  const result = await Promise.race([
    agent.invoke(
      `Purchase request details:\n${JSON.stringify(input, null, 2)}`
    ),
    new Promise<never>((_, reject) => {
      timeoutId = setTimeout(
        () => reject(new Error(`Specialist timed out after ${SPECIALIST_TIMEOUT_MS / 1000}s`)),
        SPECIALIST_TIMEOUT_MS
      )
    }),
  ]).finally(() => clearTimeout(timeoutId))

  return result.toString()
}
