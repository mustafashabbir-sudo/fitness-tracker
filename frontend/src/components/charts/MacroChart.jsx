import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'

const COLORS = ['#3b82f6', '#10b981', '#f59e0b']

export default function MacroChart({ protein, carbs, fat }) {
  const data = [
    { name: 'Protein', value: protein, grams: protein },
    { name: 'Carbs', value: carbs, grams: carbs },
    { name: 'Fat', value: fat, grams: fat },
  ]

  const total = protein + carbs + fat

  if (total === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-gray-500">
        No macro data available
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={200}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={50}
          outerRadius={70}
          paddingAngle={2}
          dataKey="value"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index]} />
          ))}
        </Pie>
        <Tooltip
          formatter={(value, name, props) => [`${props.payload.grams}g`, name]}
        />
        <Legend
          formatter={(value, entry) => (
            <span className="text-sm text-gray-600">
              {value}: {entry.payload.grams}g
            </span>
          )}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}
