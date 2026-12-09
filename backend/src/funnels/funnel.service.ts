import { prisma } from '../db/prisma.js'
import type { EventType, Prisma } from '../generated/prisma/client.js'

const FUNNEL_STEPS = [
  'page_view',
  'product_view',
  'add_to_cart',
  'checkout_started',
  'purchase',
] as const satisfies readonly EventType[]

type FunnelFilters = {
  websiteId: string
  from: Date
  to: Date
}

export async function getConversionFunnel(
  { websiteId, from, to }: FunnelFilters,
  db: Pick<Prisma.TransactionClient, 'event'> = prisma,
) {
  const events = await db.event.findMany({
    where: {
      eventType: { in: [...FUNNEL_STEPS] },
      timestamp: { lt: to },
      session: { websiteId, startedAt: { gte: from, lt: to } },
    },
    orderBy: [{ timestamp: 'asc' }, { receivedAt: 'asc' }, { id: 'asc' }],
    select: { sessionId: true, eventType: true },
  })

  const nextStepBySession = new Map<string, number>()
  const counts = FUNNEL_STEPS.map(() => 0)

  for (const { sessionId, eventType } of events) {
    const nextStep = nextStepBySession.get(sessionId) ?? 0
    if (eventType === FUNNEL_STEPS[nextStep]) {
      counts[nextStep] += 1
      nextStepBySession.set(sessionId, nextStep + 1)
    }
  }

  const steps = FUNNEL_STEPS.map((eventType, index) => {
    const sessions = counts[index]
    const previousSessions = counts[index - 1]

    return {
      eventType,
      sessions,
      dropOffRate: previousSessions
        ? ((previousSessions - sessions) / previousSessions) * 100
        : null,
    }
  })

  const entrySessions = counts[0]
  const completedSessions = counts[counts.length - 1]
  return {
    steps,
    conversionRate: entrySessions
      ? (completedSessions / entrySessions) * 100
      : null,
  }
}
