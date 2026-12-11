import { randomBytes } from 'node:crypto'
import { Prisma } from '../generated/prisma/client.js'
import { prisma } from '../db/prisma.js'
import type { CreateWebsiteInput } from './website.schema.js'

export class WebsiteConflictError extends Error {
  constructor() {
    super('Website identifier already exists')
    this.name = 'WebsiteConflictError'
  }
}

export async function listWebsites() {
  return prisma.website.findMany({
    orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
    select: { id: true, name: true, domain: true, createdAt: true },
  })
}

export async function createWebsite(input: CreateWebsiteInput) {
  const domainSlug = input.domain
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  const id = `site-${domainSlug.slice(0, 47)}-${randomBytes(4).toString('hex')}`

  try {
    return await prisma.website.create({
      data: { id, name: input.name, domain: input.domain },
      select: { id: true, name: true, domain: true, createdAt: true },
    })
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new WebsiteConflictError()
    }

    throw error
  }
}
