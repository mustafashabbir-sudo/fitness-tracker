import { useEffect, useState } from 'react'
import Card from '../components/ui/Card'
import Loading from '../components/ui/Loading'
import { getWorkoutHistory } from '../services/api'
import { formatDate, getWorkoutTypeLabel, getWorkoutTypeEmoji, getStatusColor } from '../utils/formatters'

export default function WorkoutHistory() {
  const [workouts, setWorkouts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function fetchWorkouts() {
      try {
        const data = await getWorkoutHistory(30)
        setWorkouts(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    fetchWorkouts()
  }, [])

  if (loading) return <Loading />
  if (error) return <div className="text-danger">Error: {error}</div>

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <h2 className="text-2xl font-bold text-gray-900">Workout History</h2>

      {workouts.length === 0 ? (
        <Card className="text-center py-12">
          <p className="text-gray-500">No workout history yet. Start training!</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {workouts.map((workout) => (
            <Card key={workout.id}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="text-3xl">
                    {getWorkoutTypeEmoji(workout.type)}
                  </div>
                  <div>
                    <h4 className="font-semibold">{getWorkoutTypeLabel(workout.type)}</h4>
                    <p className="text-sm text-gray-500">{formatDate(workout.date)}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(workout.status)}`}>
                    {workout.status}
                  </span>
                  <p className="text-sm text-gray-500 mt-1">
                    {workout.logs?.length || 0} / {workout.exercises?.length || 0} exercises
                  </p>
                </div>
              </div>

              {workout.logs && workout.logs.length > 0 && (
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {workout.exercises?.slice(0, 6).map((ex) => {
                      const log = workout.logs.find((l) => l.exerciseId === ex.exerciseId)
                      return (
                        <div
                          key={ex.id}
                          className={`text-sm p-2 rounded ${log ? 'bg-emerald-50' : 'bg-gray-50'}`}
                        >
                          <p className="font-medium truncate">{ex.exercise.name}</p>
                          {log && (
                            <p className="text-gray-500">
                              {log.weightUsed ? `${log.weightUsed} lbs` : 'BW'} x {log.setsCompleted} sets
                            </p>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {workout.notes && (
                <p className="mt-4 text-sm text-gray-600 italic">"{workout.notes}"</p>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
