import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockInvoke = vi.fn()

vi.mock('@strands-agents/sdk', () => ({
  Agent: class MockAgent {
    config: Record<string, unknown>
    constructor(config: Record<string, unknown>) {
      this.config = config
      mockConstructor(config)
    }
    invoke = mockInvoke
  },
}))

vi.mock('../models.js', () => ({
  createModel: vi.fn((id: string) => ({ modelId: id })),
  SPECIALIST_MODEL: 'default-specialist-model',
}))

const mockConstructor = vi.fn()

import { invokeSpecialist } from './create-specialist-agent.js'

describe('invokeSpecialist', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should invoke the agent and return its response', async () => {
    mockInvoke.mockResolvedValue({ toString: () => 'specialist response' })

    const result = await invokeSpecialist('system prompt', { item: 'laptop' })

    expect(result).toBe('specialist response')
    expect(mockConstructor).toHaveBeenCalledWith(
      expect.objectContaining({
        systemPrompt: 'system prompt',
        printer: false,
      })
    )
  })

  it('should use the default specialist model when no override is given', async () => {
    mockInvoke.mockResolvedValue({ toString: () => 'ok' })

    await invokeSpecialist('prompt', { item: 'test' })

    expect(mockConstructor).toHaveBeenCalledWith(
      expect.objectContaining({
        model: { modelId: 'default-specialist-model' },
      })
    )
  })

  it('should use a custom model when modelId is provided', async () => {
    mockInvoke.mockResolvedValue({ toString: () => 'ok' })

    await invokeSpecialist('prompt', { item: 'test' }, { modelId: 'custom-model' })

    expect(mockConstructor).toHaveBeenCalledWith(
      expect.objectContaining({
        model: { modelId: 'custom-model' },
      })
    )
  })

  it('should pass tools to the agent when provided', async () => {
    mockInvoke.mockResolvedValue({ toString: () => 'ok' })
    const fakeTool = { name: 'fake' } as never

    await invokeSpecialist('prompt', { item: 'test' }, { tools: [fakeTool] })

    expect(mockConstructor).toHaveBeenCalledWith(
      expect.objectContaining({
        tools: [fakeTool],
      })
    )
  })

  it('should propagate agent errors', async () => {
    mockInvoke.mockRejectedValue(new Error('bedrock rate limit'))

    await expect(invokeSpecialist('prompt', { item: 'test' }))
      .rejects.toThrow('bedrock rate limit')
  })

  it('should format input as JSON in the prompt', async () => {
    mockInvoke.mockResolvedValue({ toString: () => 'ok' })

    await invokeSpecialist('prompt', { item: 'laptop', budget: '1000' })

    const invokedWith = mockInvoke.mock.calls[0][0] as string
    expect(invokedWith).toContain('Purchase request details:')
    expect(invokedWith).toContain('"item": "laptop"')
    expect(invokedWith).toContain('"budget": "1000"')
  })
})
