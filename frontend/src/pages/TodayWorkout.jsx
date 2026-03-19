import { useEffect, useState } from 'react'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Modal from '../components/ui/Modal'
import Loading from '../components/ui/Loading'
import { getTodayWorkout, logExercise, completeWorkout, skipWorkout } from '../services/api'
import { getWorkoutTypeLabel, getWorkoutTypeEmoji } from '../utils/formatters'

export default function TodayWorkout() {
  const [workout, setWorkout] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [logModal, setLogModal] = useState(null)
  const [logData, setLogData] = useState({
    setsCompleted: 3,
    repsPerSet: [],
    weightUsed: '',
    notes: '',
    energyLevel: 3,
  })
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchWorkout()
  }, [])

  async function fetchWorkout() {
    try {
      setLoading(true)
      const data = await getTodayWorkout()
      setWorkout(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  function openLogModal(exercise) {
    const existingLog = workout?.logs?.find((l) => l.exerciseId === exercise.exerciseId)
    setLogData({
      setsCompleted: existingLog?.setsCompleted || exercise.plannedSets,
      repsPerSet: existingLog?.repsPerSet ? JSON.parse(existingLog.repsPerSet) : [],
      weightUsed: existingLog?.weightUsed || exercise.suggestedWeight || '',
      notes: existingLog?.notes || '',
      energyLevel: existingLog?.energyLevel || 3,
    })
    setLogModal(exercise)
  }

  async function handleLogSubmit(e) {
    e.preventDefault()
    setSubmitting(true)
    try {
      await logExercise(workout.id, {
        exerciseId: logModal.exerciseId,
        ...logData,
        repsPerSet: logData.repsPerSet.length > 0 ? logData.repsPerSet : [10, 10, 10].slice(0, logData.setsCompleted),
      })
      await fetchWorkout()
      setLogModal(null)
    } catch (err) {
      alert(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleComplete() {
    if (!window.confirm('Mark this workout as complete?')) return
    try {
      await completeWorkout(workout.id, { status: 'completed' })
      await fetchWorkout()
    } catch (err) {
      alert(err.message)
    }
  }

  async function handleSkip() {
    if (!window.confirm('Skip this workout?')) return
    try {
      await skipWorkout(workout.id, {})
      await fetchWorkout()
    } catch (err) {
      alert(err.message)
    }
  }

  if (loading) return <Loading />
  if (error) return <div className="text-danger">Error: {error}</div>

  if (workout?.type === 'rest') {
    return (
      <div className="space-y-6 pb-20 md:pb-0">
        <h2 className="text-2xl font-bold text-gray-900">Today's Workout</h2>
        <Card className="text-center py-12">
          <span className="text-6xl mb-4 block">😴</span>
          <h3 className="text-xl font-semibold mb-2">Rest Day</h3>
          <p className="text-gray-600">
            Take it easy today. Recovery is just as important as training!
          </p>
        </Card>
      </div>
    )
  }

  const completedExercises = workout?.logs?.length || 0
  const totalExercises = workout?.exercises?.length || 0
  const progress = totalExercises > 0 ? (completedExercises / totalExercises) * 100 : 0

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Today's Workout</h2>
          <p className="text-gray-600">
            {getWorkoutTypeEmoji(workout?.type)} {getWorkoutTypeLabel(workout?.type)}
          </p>
        </div>
        <div className="flex gap-2">
          {workout?.status === 'pending' && (
            <>
              <Button variant="secondary" onClick={handleSkip}>Skip</Button>
              <Button variant="success" onClick={handleComplete}>Complete</Button>
            </>
          )}
          {workout?.status === 'completed' && (
            <span className="px-4 py-2 bg-success text-white rounded-lg font-medium">
              Completed!
            </span>
          )}
        </div>
      </div>

      {/* Progress */}
      <Card>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-600">Progress</span>
          <span className="text-sm font-medium">{completedExercises} / {totalExercises}</span>
        </div>
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-success transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </Card>

      {/* Exercises */}
      <div className="space-y-4">
        {workout?.exercises?.map((exercise) => {
          const log = workout.logs?.find((l) => l.exerciseId === exercise.exerciseId)
          const isLogged = !!log

          return (
            <Card
              key={exercise.id}
              className={`cursor-pointer transition-all hover:shadow-md ${
                isLogged ? 'border-l-4 border-l-success' : ''
              }`}
              onClick={() => openLogModal(exercise)}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-semibold">{exercise.exercise.name}</h4>
                  <p className="text-sm text-gray-500">
                    {exercise.plannedSets} sets x {exercise.plannedReps} reps
                    {exercise.restSeconds && ` | ${exercise.restSeconds}s rest`}
                  </p>
                  {exercise.suggestedWeight && (
                    <p className="text-sm text-primary-600">
                      Suggested: {exercise.suggestedWeight} lbs
                    </p>
                  )}
                </div>
                <div className="text-right">
                  {isLogged ? (
                    <div>
                      <span className="text-success font-medium">Logged</span>
                      <p className="text-sm text-gray-500">
                        {log.weightUsed && `${log.weightUsed} lbs`}
                      </p>
                    </div>
                  ) : (
                    <Button size="sm" variant="secondary">Log</Button>
                  )}
                </div>
              </div>
            </Card>
          )
        })}
      </div>

      {/* Log Modal */}
      <Modal
        isOpen={!!logModal}
        onClose={() => setLogModal(null)}
        title={`Log: ${logModal?.exercise?.name}`}
      >
        <form onSubmit={handleLogSubmit} className="space-y-4">
          <Input
            label="Sets Completed"
            type="number"
            min="1"
            max="10"
            value={logData.setsCompleted}
            onChange={(e) => setLogData({ ...logData, setsCompleted: parseInt(e.target.value) })}
          />
          <Input
            label="Weight Used (lbs)"
            type="number"
            step="2.5"
            min="0"
            placeholder="e.g., 135"
            value={logData.weightUsed}
            onChange={(e) => setLogData({ ...logData, weightUsed: e.target.value })}
          />
          <div>
            <label className="label">Energy Level</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((level) => (
                <button
                  key={level}
                  type="button"
                  className={`flex-1 py-2 rounded-lg border ${
                    logData.energyLevel === level
                      ? 'bg-primary-600 text-white border-primary-600'
                      : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
                  }`}
                  onClick={() => setLogData({ ...logData, energyLevel: level })}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>
          <Input
            label="Notes (optional)"
            placeholder="How did it feel?"
            value={logData.notes}
            onChange={(e) => setLogData({ ...logData, notes: e.target.value })}
          />
          <div className="flex gap-2 pt-4">
            <Button
              type="button"
              variant="secondary"
              className="flex-1"
              onClick={() => setLogModal(null)}
            >
              Cancel
            </Button>
            <Button type="submit" className="flex-1" loading={submitting}>
              Save
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
