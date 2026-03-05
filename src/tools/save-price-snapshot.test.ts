import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { appendPriceSnapshot, type PriceSnapshot } from './save-price-snapshot.js'
import { readFile, writeFile } from 'node:fs/promises'

vi.mock('node:fs/promises', () => ({
  readFile: vi.fn(),
  writeFile: vi.fn(),
}))

const mockReadFile = vi.mocked(readFile)
const mockWriteFile = vi.mocked(writeFile)

const snapshot: PriceSnapshot = {
  item: 'Test Laptop',
  priceRange: { low: 500, mid: 1000, high: 2000, currency: 'USD' },
  summary: 'Laptops range from $500 to $2000.',
}

describe('appendPriceSnapshot', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2025-06-15T10:30:00.000Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('should create a new log when file does not exist', async () => {
    mockReadFile.mockRejectedValue(new Error('ENOENT'))
    mockWriteFile.mockResolvedValue()

    const result = await appendPriceSnapshot(snapshot, '/tmp/test-log.json')

    expect(result).toBe('Price snapshot saved to test-log.json')
    expect(mockWriteFile).toHaveBeenCalledOnce()

    const written = JSON.parse(mockWriteFile.mock.calls[0][1] as string)
    expect(written).toHaveLength(1)
    expect(written[0]).toEqual({
      ...snapshot,
      timestamp: '2025-06-15T10:30:00.000Z',
    })
  })

  it('should append to an existing log', async () => {
    const existing = [{ item: 'Old Entry', timestamp: '2025-01-01T00:00:00.000Z' }]
    mockReadFile.mockResolvedValue(JSON.stringify(existing))
    mockWriteFile.mockResolvedValue()

    await appendPriceSnapshot(snapshot, '/tmp/test-log.json')

    const written = JSON.parse(mockWriteFile.mock.calls[0][1] as string)
    expect(written).toHaveLength(2)
    expect(written[0].item).toBe('Old Entry')
    expect(written[1].item).toBe('Test Laptop')
  })

  it('should include an ISO timestamp on each entry', async () => {
    mockReadFile.mockRejectedValue(new Error('ENOENT'))
    mockWriteFile.mockResolvedValue()

    await appendPriceSnapshot(snapshot, '/tmp/test-log.json')

    const written = JSON.parse(mockWriteFile.mock.calls[0][1] as string)
    expect(written[0].timestamp).toBe('2025-06-15T10:30:00.000Z')
  })

  it('should propagate write errors', async () => {
    mockReadFile.mockRejectedValue(new Error('ENOENT'))
    mockWriteFile.mockRejectedValue(new Error('EACCES: permission denied'))

    await expect(appendPriceSnapshot(snapshot, '/tmp/test-log.json'))
      .rejects.toThrow('EACCES: permission denied')
  })
})
