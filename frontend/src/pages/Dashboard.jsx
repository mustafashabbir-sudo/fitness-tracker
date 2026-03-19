import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Card, { StatCard } from '../components/ui/Card'
import Button from '../components/ui/Button'
import Loading from '../components/ui/Loading'
import WeightChart from '../components/charts/WeightChart'
import { getDashboardStats, getWeightTrend, getThisWeek } from '../services/api'
import { getWorkoutTypeEmoji, getStatusColor, formatWeight } from '../utils/formatters'

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [weightData, setWeightData] = useState([])
  const [weekData, setWeekData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function fetchData() {
      try {
        const [statsRes, weightRes, weekRes] = await Promise.all([
          getDashboardStats(),
          getWeightTrend(30),
          getThisWeek(),
        ])
        setStats(statsRes)
        setWeightData(weightRes)
        setWeekData(weekRes)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading) return <Loading />
  if (error) return <div className="text-danger">Error: {error}</div>

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
        <div className="flex gap-2">
          <Link to="/body">
            <Button variant="secondary" size="sm">Log Weight</Button>
          </Link>
          <Link to="/workout">
            <Button size="sm">Today's Workout</Button>
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Current Weight"
          value={stats?.currentWeight ? formatWeight(stats.currentWeight) : 'Not logged'}
          subValue={stats?.goalWeight ? `Goal: ${formatWeight(stats.goalWeight)}` : null}
          icon="⚖️"
        />
        <StatCard
          label="Avg Calories"
          value={stats?.avgCalories || 0}
          subValue={`Target: ${stats?.targetCalories || 2000}`}
          icon="🍎"
        />
        <StatCard
          label="Total Workouts"
          value={stats?.totalWorkouts || 0}
          icon="💪"
        />
        <StatCard
          label="Current Streak"
          value={`${stats?.currentStreak || 0} days`}
          icon="🔥"
        />
      </div>

      {/* This Week */}
      <Card>
        <h3 className="text-lg font-semibold mb-4">This Week</h3>
        <div className="grid grid-cols-7 gap-2">
          {weekData.map((day) => (
            <div
              key={day.date}
              className={`text-center p-3 rounded-lg ${
                day.status ? getStatusColor(day.status) : 'bg-gray-50'
              }`}
            >
              <p className="text-xs font-medium">{day.day}</p>
              <p className="text-lg my-1">
                {day.type ? getWorkoutTypeEmoji(day.type) : '-'}
              </p>
              <p className="text-xs capitalize">{day.type || ''}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Weight Trend */}
      <Card>
        <h3 className="text-lg font-semibold mb-4">Weight Trend (30 Days)</h3>
        <WeightChart
          data={weightData}
          goalWeight={stats?.goalWeight}
          startWeight={stats?.startWeight}
        />
      </Card>
    </div>
  )
}
