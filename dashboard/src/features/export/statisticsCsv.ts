export type StatisticsCsvRow = {
  category: string
  metric: string
  dimension: string
  value: string | number
}

const headers = ['category', 'metric', 'dimension', 'value']

function escapeCell(value: string | number) {
  let text = String(value)

  // Prevent spreadsheet applications from evaluating exported text as a formula.
  let firstVisibleCharacter = 0
  while (
    firstVisibleCharacter < text.length &&
    text.charCodeAt(firstVisibleCharacter) <= 0x20
  ) {
    firstVisibleCharacter += 1
  }

  if (
    firstVisibleCharacter < text.length &&
    '=+@-'.includes(text[firstVisibleCharacter])
  ) {
    text = `'${text}`
  }

  return `"${text.replaceAll('"', '""')}"`
}

export function buildStatisticsCsv(rows: StatisticsCsvRow[]) {
  const csvRows = rows.map((row) => [
    row.category,
    row.metric,
    row.dimension,
    row.value,
  ])

  return [headers, ...csvRows]
    .map((row) => row.map(escapeCell).join(','))
    .join('\r\n')
}

export function downloadStatisticsCsv(
  rows: StatisticsCsvRow[],
  filename: string,
) {
  const blob = new Blob([`\uFEFF${buildStatisticsCsv(rows)}`], {
    type: 'text/csv;charset=utf-8',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 0)
}
