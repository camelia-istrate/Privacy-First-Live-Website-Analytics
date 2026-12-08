import { useState } from 'react'

type PeriodFilterProps = {
  defaultValue?: string
  onChange?: (period: string) => void
}

const periods = [
  { value: '24h', label: 'Last 24 hours' },
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
]

export default function PeriodFilter({
  defaultValue = '7d',
  onChange,
}: PeriodFilterProps) {
  const [selectedPeriod, setSelectedPeriod] = useState(defaultValue)

  return (
    <div className="period-filter">
      <label htmlFor="period-filter">Period</label>
      <select
        id="period-filter"
        value={selectedPeriod}
        onChange={(event) => {
          setSelectedPeriod(event.target.value)
          onChange?.(event.target.value)
        }}
      >
        {periods.map((period) => (
          <option key={period.value} value={period.value}>
            {period.label}
          </option>
        ))}
      </select>
    </div>
  )
}
