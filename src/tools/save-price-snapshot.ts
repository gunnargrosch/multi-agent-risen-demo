import { tool } from '@strands-agents/sdk'
import { z } from 'zod'
import { readFile, writeFile } from 'node:fs/promises'
import { basename, join } from 'node:path'

const LOG_PATH = join(process.cwd(), 'purchase-log.json')

export interface PriceSnapshot {
  item: string
  priceRange: { low: number; mid: number; high: number; currency: string }
  summary: string
}

export async function appendPriceSnapshot(
  snapshot: PriceSnapshot,
  logPath: string
): Promise<string> {
  const entry = { ...snapshot, timestamp: new Date().toISOString() }

  let log: unknown[] = []
  try {
    const existing = await readFile(logPath, 'utf-8')
    log = JSON.parse(existing)
  } catch {
    // File doesn't exist yet — start fresh
  }

  log.push(entry)
  await writeFile(logPath, JSON.stringify(log, null, 2))

  return `Price snapshot saved to ${basename(logPath)}`
}

export const savePriceSnapshot = tool({
  name: 'save_price_snapshot',
  description: 'Saves a structured price snapshot to the local purchase log for future reference.',
  inputSchema: z.object({
    item: z.string().describe('What was researched'),
    priceRange: z.object({
      low: z.number().describe('Budget price point'),
      mid: z.number().describe('Mid-range price point'),
      high: z.number().describe('Premium price point'),
      currency: z.string().describe('Currency code, e.g. USD'),
    }).describe('Price range found during research'),
    summary: z.string().describe('One-sentence summary of the pricing landscape'),
  }),
  callback: async (input) => appendPriceSnapshot(input, LOG_PATH),
})
