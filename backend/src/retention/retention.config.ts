const DEFAULT_DATA_RETENTION_DAYS = 90

export function getDataRetentionDays(
  value = process.env.DATA_RETENTION_DAYS,
): number {
  if (value === undefined || value.trim() === '') {
    return DEFAULT_DATA_RETENTION_DAYS
  }

  if (!/^\d+$/.test(value.trim())) {
    throw new Error('DATA_RETENTION_DAYS must be a positive whole number')
  }

  const days = Number(value)

  if (!Number.isSafeInteger(days) || days < 1) {
    throw new Error('DATA_RETENTION_DAYS must be a positive whole number')
  }

  return days
}
