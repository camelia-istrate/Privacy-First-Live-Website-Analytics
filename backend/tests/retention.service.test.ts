import { beforeEach, describe, expect, it, vi } from 'vitest'
import { prisma } from '../src/db/prisma.js'
import { cleanupExpiredData } from '../src/retention/retention.service.js'

vi.mock('../src/db/prisma.js', () => ({
  prisma: {
    $transaction: vi.fn(),
  },
}))

const tx = {
  event: { deleteMany: vi.fn() },
  session: { deleteMany: vi.fn() },
}

describe('cleanupExpiredData', () => {
  const now = new Date('2026-12-11T12:00:00.000Z')
  const cutoff = new Date('2026-09-12T12:00:00.000Z')

  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(prisma.$transaction).mockImplementation(async (callback) =>
      callback(tx as never),
    )
    tx.event.deleteMany.mockResolvedValue({ count: 2 })
    tx.session.deleteMany.mockResolvedValue({ count: 1 })
  })

  it('deletes only events received before the retention cutoff', async () => {
    const result = await cleanupExpiredData(90, now)

    expect(tx.event.deleteMany).toHaveBeenCalledWith({
      where: { receivedAt: { lt: cutoff } },
    })
    expect(result.cutoff).toEqual(cutoff)
    expect(result.deletedEvents).toBe(2)
  })

  it('deletes only old sessions that have no remaining events', async () => {
    await cleanupExpiredData(90, now)

    expect(tx.session.deleteMany).toHaveBeenCalledWith({
      where: {
        startedAt: { lt: cutoff },
        events: { none: {} },
      },
    })
  })

  it.each([0, -1, 1.5, Number.MAX_SAFE_INTEGER + 1])(
    'rejects invalid retention periods (%s)',
    async (retentionDays) => {
      await expect(cleanupExpiredData(retentionDays, now)).rejects.toThrow(
        'Retention days must be a positive whole number',
      )

      expect(prisma.$transaction).not.toHaveBeenCalled()
    },
  )
})
