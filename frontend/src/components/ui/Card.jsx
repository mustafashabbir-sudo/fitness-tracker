export default function Card({ children, className = '', ...props }) {
  return (
    <div className={`card ${className}`} {...props}>
      {children}
    </div>
  )
}

export function StatCard({ label, value, subValue, icon, trend }) {
  return (
    <Card className="flex items-start justify-between">
      <div>
        <p className="text-sm text-gray-500 mb-1">{label}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        {subValue && (
          <p className={`text-sm mt-1 ${trend === 'up' ? 'text-success' : trend === 'down' ? 'text-danger' : 'text-gray-500'}`}>
            {trend === 'up' && '↑ '}
            {trend === 'down' && '↓ '}
            {subValue}
          </p>
        )}
      </div>
      {icon && <span className="text-3xl">{icon}</span>}
    </Card>
  )
}
