import { describe, it, expect, vi } from 'vitest'
import { RoutingHook } from './hooks.js'

vi.mock('./tools/index.js', () => ({
  allToolNames: {
    research_prices: 'Price Research',
    evaluate_financing: 'Financing',
    assess_risk: 'Risk Assessment',
  },
}))

function createHookWithCallback() {
  const hook = new RoutingHook()
  let capturedCallback: (event: { toolUse: { name: string } }) => void

  const mockRegistry = {
    addCallback: vi.fn((_event: unknown, callback: typeof capturedCallback) => {
      capturedCallback = callback
    }),
  }

  hook.registerCallbacks(mockRegistry as never)
  return { hook, fire: (name: string) => capturedCallback({ toolUse: { name } }) }
}

describe('RoutingHook', () => {
  it('should track specialist tool calls', () => {
    const { hook, fire } = createHookWithCallback()

    fire('research_prices')
    fire('assess_risk')

    expect(hook.getCalledTools()).toEqual(['research_prices', 'assess_risk'])
  })

  it('should ignore tool calls not in the specialist registry', () => {
    const { hook, fire } = createHookWithCallback()

    fire('unknown_tool')

    expect(hook.getCalledTools()).toEqual([])
  })

  it('should return a defensive copy from getCalledTools', () => {
    const { hook, fire } = createHookWithCallback()

    fire('research_prices')

    const first = hook.getCalledTools()
    const second = hook.getCalledTools()

    expect(first).toEqual(second)
    expect(first).not.toBe(second)
  })

  it('should isolate state across instances', () => {
    const a = createHookWithCallback()
    const b = createHookWithCallback()

    a.fire('research_prices')
    b.fire('assess_risk')

    expect(a.hook.getCalledTools()).toEqual(['research_prices'])
    expect(b.hook.getCalledTools()).toEqual(['assess_risk'])
  })
})
