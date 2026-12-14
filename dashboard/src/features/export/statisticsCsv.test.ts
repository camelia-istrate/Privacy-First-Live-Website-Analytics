import { expect, it } from 'vitest'
import { buildStatisticsCsv } from './statisticsCsv'

it('preserves empty cells and protects formula-like text', () => {
  const csv = buildStatisticsCsv([
    { category: '', metric: '', dimension: ' ', value: '' },
    { category: '', metric: '', dimension: ' \t=1+1', value: '=SUM(A1:A2)' },
  ])

  expect(csv.split('\r\n').slice(1)).toEqual([
    '"",""," ",""',
    `"","","' \t=1+1","'=SUM(A1:A2)"`,
  ])
})
