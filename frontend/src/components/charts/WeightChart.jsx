import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts'
import { format, parseISO } from 'date-fns'

export default function WeightChart({ data, goalWeight, startWeight }) {
  if (!data || data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-gray-500">
        No weight data yet. Start logging your weight!
      </div>
    )
  }

  const weights = data.map((d) => d.weight)
  const minWeight = Math.min(...weights) - 5
  const maxWeight = Math.max(...weights) + 5

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis
          dataKey="date"
          tickFormatter={(date) => format(parseISO(date), 'MMM d')}
          stroke="#9ca3af"
          fontSize={12}
        />
        <YAxis
          domain={[minWeight, maxWeight]}
          stroke="#9ca3af"
          fontSize={12}
          tickFormatter={(value) => `${value} lbs`}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: 'white',
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
          }}
          labelFormatter={(date) => format(parseISO(date), 'MMM d, yyyy')}
          formatter={(value) => [`${value} lbs`, 'Weight']}
        />
        {goalWeight && (
          <ReferenceLine
            y={goalWeight}
            stroke="#10b981"
            strokeDasharray="5 5"
            label={{ value: 'Goal', position: 'right', fill: '#10b981', fontSize: 12 }}
          />
        )}
        {startWeight && (
          <ReferenceLine
            y={startWeight}
            stroke="#f59e0b"
            strokeDasharray="5 5"
            label={{ value: 'Start', position: 'right', fill: '#f59e0b', fontSize: 12 }}
          />
        )}
        <Line
          type="monotone"
          dataKey="weight"
          stroke="#3b82f6"
          strokeWidth={2}
          dot={{ fill: '#3b82f6', strokeWidth: 0, r: 4 }}
          activeDot={{ r: 6 }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
