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

type FunnelStepInput = { eventType: EventType }

type EventReader = Pick<Prisma.TransactionClient, 'event'>

async function calculateFunnel(
  { websiteId, from, to }: FunnelFilters,
  configuredSteps: readonly FunnelStepInput[],
  db: EventReader,
) {
  const eventTypes = configuredSteps.map(({ eventType }) => eventType)
  const events = await db.event.findMany({
    where: {
      eventType: { in: [...new Set(eventTypes)] },
      timestamp: { lt: to },
      session: { websiteId, startedAt: { gte: from, lt: to } },
    },
    orderBy: [{ timestamp: 'asc' }, { receivedAt: 'asc' }, { id: 'asc' }],
    select: { sessionId: true, eventType: true },
  })

  const nextStepBySession = new Map<string, number>()
  const counts = configuredSteps.map(() => 0)

  for (const { sessionId, eventType } of events) {
    const nextStep = nextStepBySession.get(sessionId) ?? 0
    if (eventType === configuredSteps[nextStep]?.eventType) {
      counts[nextStep] += 1
      nextStepBySession.set(sessionId, nextStep + 1)
    }
  }

  const steps = configuredSteps.map(({ eventType }, index) => {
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

export async function getConversionFunnel(
  { websiteId, from, to }: FunnelFilters,
  db: EventReader = prisma,
) {
  return calculateFunnel(
    { websiteId, from, to },
    FUNNEL_STEPS.map((eventType) => ({ eventType })),
    db,
  )
}

export async function getCustomFunnelResults(
  { websiteId, from, to }: FunnelFilters,
  steps: readonly FunnelStepInput[],
  db: EventReader = prisma,
) {
  return calculateFunnel({ websiteId, from, to }, steps, db)
}
