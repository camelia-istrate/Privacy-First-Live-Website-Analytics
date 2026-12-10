import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'
import type { ReferrerSource } from './trafficApi'

const colors = ['#147d63', '#63a68d', '#a8cbb9', '#d2e4d8', '#e6eee8']

export default function TrafficSourcesChart({
  data,
}: {
  data: ReferrerSource[]
}) {
  return (
    <div
      className="traffic-sources-chart"
      role="img"
      aria-label="Traffic sources distribution chart"
    >
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="sessions"
            nameKey="source"
            cx="50%"
            cy="50%"
            outerRadius="82%"
          >
            {data.map((source, index) => (
              <Cell
                key={source.source}
                fill={colors[index % colors.length]}
              />
            ))}
          </Pie>
          <Tooltip
            formatter={(value, _name, item) => [
              `${value} sessions (${item.payload.percentage}%)`,
              item.payload.source,
            ]}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}