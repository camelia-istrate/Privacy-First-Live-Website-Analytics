import { prisma } from '../db/prisma.js'
import type { SaveFunnelInput } from './funnel.schema.js'

const funnelSelection = {
  id: true,
  websiteId: true,
  name: true,
  createdAt: true,
  steps: {
    orderBy: { position: 'asc' as const },
    select: { position: true, eventType: true },
  },
}

export class FunnelWebsiteNotFoundError extends Error {
  constructor() {
    super('Website does not exist')
    this.name = 'FunnelWebsiteNotFoundError'
  }
}

export async function listFunnels(websiteId: string) {
  return prisma.funnel.findMany({
    where: { websiteId },
    orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
    select: funnelSelection,
  })
}

export async function getFunnel(funnelId: string, websiteId: string) {
  return prisma.funnel.findFirst({
    where: { id: funnelId, websiteId },
    select: funnelSelection,
  })
}

export async function createFunnel(input: SaveFunnelInput) {
  const website = await prisma.website.findUnique({
    where: { id: input.websiteId },
    select: { id: true },
  })
  if (!website) throw new FunnelWebsiteNotFoundError()

  return prisma.funnel.create({
    data: {
      websiteId: input.websiteId,
      name: input.name,
      steps: {
        create: input.steps.map(({ eventType }, position) => ({
          position,
          eventType,
        })),
      },
    },
    select: funnelSelection,
  })
}

export async function updateFunnel(
  funnelId: string,
  input: SaveFunnelInput,
) {
  const website = await prisma.website.findUnique({
    where: { id: input.websiteId },
    select: { id: true },
  })
  if (!website) throw new FunnelWebsiteNotFoundError()

  const existing = await getFunnel(funnelId, input.websiteId)
  if (!existing) return null

  return prisma.funnel.update({
    where: { id: funnelId },
    data: {
      name: input.name,
      steps: {
        deleteMany: {},
        create: input.steps.map(({ eventType }, position) => ({
          position,
          eventType,
        })),
      },
    },
    select: funnelSelection,
  })
}

export async function deleteFunnel(funnelId: string, websiteId: string) {
  const result = await prisma.funnel.deleteMany({
    where: { id: funnelId, websiteId },
  })
  return result.count > 0
}
