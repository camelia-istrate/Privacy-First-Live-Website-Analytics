import { prisma } from '../src/db/prisma.js'
import { buildSyntheticTraffic } from './synthetic-traffic.js'

const WEBSITE_ID = 'demo-store'

async function main() {
  const sessions = buildSyntheticTraffic(WEBSITE_ID)

  const [, sessionResult, eventResult] = await prisma.$transaction([
    prisma.website.upsert({
      where: { id: WEBSITE_ID },
      update: {},
      create: { id: WEBSITE_ID, name: 'Demo Store', domain: 'localhost' },
    }),
    prisma.session.createMany({
      data: sessions.map(({ session }) => session),
      skipDuplicates: true,
    }),
    prisma.event.createMany({
      data: sessions.flatMap(({ events }) => events),
      skipDuplicates: true,
    }),
  ])

  console.log(
    `Synthetic dataset ready. Inserted ${sessionResult.count} sessions and ${eventResult.count} events.`,
  )
}

main()
  .catch((error: unknown) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
