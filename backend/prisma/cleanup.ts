import 'dotenv/config'
import { getDataRetentionDays } from '../src/retention/retention.config.js'
import { prisma } from '../src/db/prisma.js'
import { cleanupExpiredData } from '../src/retention/retention.service.js'

try {
  const retentionDays = getDataRetentionDays()
  const result = await cleanupExpiredData(retentionDays)

  console.log(
    `Retention cleanup completed at cutoff ${result.cutoff.toISOString()}: ${result.deletedEvents} events and ${result.deletedSessions} sessions deleted`,
  )
} catch (error) {
  console.error(
    error instanceof Error ? error.message : 'Retention cleanup failed',
  )
  process.exitCode = 1
} finally {
  await prisma.$disconnect()
}
