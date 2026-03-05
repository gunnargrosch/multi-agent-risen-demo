import type { HookProvider, HookRegistry } from '@strands-agents/sdk'
import { BeforeToolCallEvent } from '@strands-agents/sdk'
import { allToolNames } from './tools/index.js'

const CYAN = '\x1b[36m'
const RESET = '\x1b[0m'

export class RoutingHook implements HookProvider {
  private readonly calledTools: string[] = []

  getCalledTools(): string[] {
    return [...this.calledTools]
  }

  registerCallbacks(registry: HookRegistry): void {
    registry.addCallback(BeforeToolCallEvent, (event) => {
      const toolName = event.toolUse.name
      const displayName = allToolNames[toolName]
      if (displayName) {
        this.calledTools.push(toolName)
        console.log(`  ${CYAN}→ Calling ${displayName} Agent${RESET}`)
      }
    })
  }
}
