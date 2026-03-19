import { format, parseISO, isToday, isYesterday, formatDistanceToNow } from 'date-fns'

export function formatDate(dateString, formatStr = 'MMM d, yyyy') {
  if (!dateString) return ''
  const date = typeof dateString === 'string' ? parseISO(dateString) : dateString
  return format(date, formatStr)
}

export function formatRelativeDate(dateString) {
  if (!dateString) return ''
  const date = typeof dateString === 'string' ? parseISO(dateString) : dateString

  if (isToday(date)) return 'Today'
  if (isYesterday(date)) return 'Yesterday'
  return formatDistanceToNow(date, { addSuffix: true })
}

export function formatWeight(weight, unit = 'lbs') {
  if (!weight) return '-'
  return `${weight.toFixed(1)} ${unit}`
}

export function formatCalories(calories) {
  if (calories === null || calories === undefined) return '-'
  return `${Math.round(calories)} cal`
}

export function formatMacro(value, unit = 'g') {
  if (value === null || value === undefined) return '-'
  return `${Math.round(value)}${unit}`
}

export function getWorkoutTypeLabel(type) {
  const labels = {
    push: 'Push Day',
    pull: 'Pull Day',
    legs: 'Leg Day',
    upper: 'Upper Body',
    lower: 'Lower Body',
    rest: 'Rest Day',
    full_body: 'Full Body',
  }
  return labels[type] || type
}

export function getWorkoutTypeEmoji(type) {
  const emojis = {
    push: '🏋️',
    pull: '🏋️',
    legs: '🦵',
    upper: '💪',
    lower: '🦵',
    rest: '😴',
    full_body: '🔥',
  }
  return emojis[type] || '💪'
}

export function getStatusColor(status) {
  const colors = {
    pending: 'text-gray-500 bg-gray-100',
    completed: 'text-success bg-emerald-100',
    partial: 'text-warning bg-amber-100',
    skipped: 'text-danger bg-red-100',
    rest: 'text-primary-500 bg-primary-100',
  }
  return colors[status] || 'text-gray-500 bg-gray-100'
}
