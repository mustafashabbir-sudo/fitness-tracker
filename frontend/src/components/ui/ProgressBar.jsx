export default function ProgressBar({
  value,
  max,
  label,
  showValues = true,
  color = 'primary',
  className = '',
}) {
  const percentage = Math.min((value / max) * 100, 100)

  const colors = {
    primary: 'bg-primary-500',
    success: 'bg-success',
    warning: 'bg-warning',
    danger: 'bg-danger',
  }

  // Determine color based on percentage if not specified
  const barColor = color === 'auto'
    ? percentage >= 100 ? 'bg-success' : percentage >= 80 ? 'bg-warning' : 'bg-primary-500'
    : colors[color]

  return (
    <div className={className}>
      {(label || showValues) && (
        <div className="flex justify-between text-sm mb-1">
          {label && <span className="text-gray-600">{label}</span>}
          {showValues && (
            <span className="text-gray-500">
              {Math.round(value)} / {max}
            </span>
          )}
        </div>
      )}
      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
        <div
          className={`h-full ${barColor} transition-all duration-300`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}
