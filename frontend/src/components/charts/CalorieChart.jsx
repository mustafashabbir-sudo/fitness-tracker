import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts'
import { format, parseISO } from 'date-fns'

export default function CalorieChart({ data, target }) {
  if (!data || data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-gray-500">
        No nutrition data yet. Start logging your meals!
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis
          dataKey="date"
          tickFormatter={(date) => format(parseISO(date), 'EEE')}
          stroke="#9ca3af"
          fontSize={12}
        />
        <YAxis stroke="#9ca3af" fontSize={12} />
        <Tooltip
          contentStyle={{
            backgroundColor: 'white',
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
          }}
          labelFormatter={(date) => format(parseISO(date), 'EEEE, MMM d')}
          formatter={(value, name) => [value, name.charAt(0).toUpperCase() + name.slice(1)]}
        />
        {target && (
          <ReferenceLine
            y={target}
            stroke="#10b981"
            strokeDasharray="5 5"
            label={{ value: 'Target', position: 'right', fill: '#10b981', fontSize: 12 }}
          />
        )}
        <Bar dataKey="calories" fill="#3b82f6" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}
