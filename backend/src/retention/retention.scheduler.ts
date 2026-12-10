import { getDataRetentionDays } from './retention.config.js'
import { cleanupExpiredData } from './retention.service.js'

const CLEANUP_INTERVAL_MS = 24 * 60 * 60 * 1000

export function startRetentionCleanup() {
  const retentionDays = getDataRetentionDays()
  let cleanupInProgress = false

  const runCleanup = async () => {
    if (cleanupInProgress) return

    cleanupInProgress = true

    try {
      const result = await cleanupExpiredData(retentionDays)
      console.log(
        `Retention cleanup completed: ${result.deletedEvents} events and ${result.deletedSessions} sessions deleted`,
      )
    } catch {
      console.error('Retention cleanup failed')
    } finally {
      cleanupInProgress = false
    }
  }

  void runCleanup()
  return setInterval(() => void runCleanup(), CLEANUP_INTERVAL_MS)
}
