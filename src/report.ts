import { allToolNames } from './tools/index.js'

const BOLD = '\x1b[1m'
const GREEN = '\x1b[32m'
const DIM = '\x1b[2m'
const RESET = '\x1b[0m'
const SEP = '═'.repeat(60)
const LINE = '─'.repeat(60)

export function printHeader(request: string): void {
  console.log('\n' + SEP)
  console.log(`${BOLD}PURCHASE REQUEST${RESET}`)
  console.log(SEP)
  console.log(`"${request}"`)
  console.log('\nCoordinator is analyzing your request...\n')
}

export function printRecommendation(synthesis: string): void {
  console.log('\n' + SEP)
  console.log(`${BOLD}PURCHASING RECOMMENDATION${RESET}`)
  console.log(SEP)
  console.log(synthesis)
}

export function printSummary(calledToolNames: string[]): void {
  const called = calledToolNames
    .map((name) => allToolNames[name] ?? name)
    .join(', ')

  const skipped = Object.entries(allToolNames)
    .filter(([key]) => !calledToolNames.includes(key))
    .map(([, display]) => display)
    .join(', ')

  console.log('\n' + LINE)
  console.log(`${GREEN}Agents called:${RESET}  ${called || 'none'}`)
  console.log(`${DIM}Agents skipped: ${skipped || 'none'}${RESET}`)
  console.log(LINE + '\n')
}
