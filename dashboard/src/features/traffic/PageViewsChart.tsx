import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { PageViewPoint } from './trafficApi'
import './traffic.css'

export default function PageViewsChart({ data }: { data: PageViewPoint[] }) {
  const formattedData = data.map((point) => ({
    ...point,
    label: new Date(`${point.date}T00:00:00Z`).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    }),
  }))

  return (
    <div
      className="traffic-chart"
      role="img"
      aria-label="Daily page views chart"
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={formattedData}
          margin={{ top: 12, right: 12, bottom: 4, left: -16 }}
        >
          <CartesianGrid stroke="#edf1ee" vertical={false} />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tick={{ fill: '#87918c', fontSize: 10 }}
          />
          <YAxis
            allowDecimals={false}
            tickLine={false}
            axisLine={false}
            tick={{ fill: '#87918c', fontSize: 10 }}
          />
          <Tooltip />
          <Line
            type="monotone"
            dataKey="pageViews"
            name="Page views"
            stroke="#147d63"
            strokeWidth={2.5}
            dot={formattedData.length === 1 ? { r: 3 } : false}
            activeDot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
