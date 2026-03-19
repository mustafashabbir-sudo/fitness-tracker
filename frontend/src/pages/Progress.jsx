import { useEffect, useState } from 'react'
import Card from '../components/ui/Card'
import { Select } from '../components/ui/Input'
import Loading from '../components/ui/Loading'
import WeightChart from '../components/charts/WeightChart'
import CalorieChart from '../components/charts/CalorieChart'
import StrengthChart from '../components/charts/StrengthChart'
import {
  getWeightTrend,
  getNutritionTrend,
  getStrengthProgress,
  getExercises,
  getUserProfile,
  getStreak,
} from '../services/api'

export default function Progress() {
  const [weightData, setWeightData] = useState([])
  const [nutritionData, setNutritionData] = useState([])
  const [strengthData, setStrengthData] = useState([])
  const [exercises, setExercises] = useState([])
  const [selectedExercise, setSelectedExercise] = useState(null)
  const [profile, setProfile] = useState(null)
  const [streakData, setStreakData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchInitialData()
  }, [])

  useEffect(() => {
    if (selectedExercise) {
      fetchStrengthData(selectedExercise)
    }
  }, [selectedExercise])

  async function fetchInitialData() {
    try {
      const [weightRes, nutritionRes, exercisesRes, profileRes, streakRes] = await Promise.all([
        getWeightTrend(60),
        getNutritionTrend(14),
        getExercises(),
        getUserProfile(),
        getStreak(),
      ])
      setWeightData(weightRes)
      setNutritionData(nutritionRes)
      setExercises(exercisesRes)
      setProfile(profileRes)
      setStreakData(streakRes)

      // Select first compound exercise by default
      const compoundExercise = exercisesRes.find((e) => e.category === 'compound')
      if (compoundExercise) {
        setSelectedExercise(compoundExercise.id)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function fetchStrengthData(exerciseId) {
    try {
      const data = await getStrengthProgress(exerciseId)
      setStrengthData(data)
    } catch (err) {
      console.error('Failed to fetch strength data:', err)
    }
  }

  if (loading) return <Loading />
  if (error) return <div className="text-danger">Error: {error}</div>

  const compoundExercises = exercises
    .filter((e) => e.category === 'compound')
    .map((e) => ({ value: e.id, label: e.name }))

  const selectedExerciseName = exercises.find((e) => e.id === selectedExercise)?.name

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <h2 className="text-2xl font-bold text-gray-900">Progress</h2>

      {/* Streak Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="text-center">
          <p className="text-3xl font-bold text-primary-600">{streakData?.currentStreak || 0}</p>
          <p className="text-sm text-gray-500">Current Streak</p>
        </Card>
        <Card className="text-center">
          <p className="text-3xl font-bold text-success">{streakData?.longestStreak || 0}</p>
          <p className="text-sm text-gray-500">Longest Streak</p>
        </Card>
        <Card className="text-center">
          <p className="text-3xl font-bold text-gray-700">{streakData?.totalWorkouts || 0}</p>
          <p className="text-sm text-gray-500">Total Workouts</p>
        </Card>
      </div>

      {/* Weight Progress */}
      <Card>
        <h3 className="text-lg font-semibold mb-4">Weight Progress (60 Days)</h3>
        <WeightChart
          data={weightData}
          goalWeight={profile?.goalWeight}
          startWeight={profile?.startWeight}
        />
        {weightData.length >= 2 && (
          <div className="mt-4 pt-4 border-t flex justify-around text-center">
            <div>
              <p className="text-sm text-gray-500">Starting</p>
              <p className="font-bold">{weightData[0]?.weight} lbs</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Current</p>
              <p className="font-bold">{weightData[weightData.length - 1]?.weight} lbs</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Change</p>
              <p className={`font-bold ${
                weightData[weightData.length - 1]?.weight < weightData[0]?.weight
                  ? 'text-success'
                  : 'text-danger'
              }`}>
                {(weightData[weightData.length - 1]?.weight - weightData[0]?.weight).toFixed(1)} lbs
              </p>
            </div>
          </div>
        )}
      </Card>

      {/* Nutrition Progress */}
      <Card>
        <h3 className="text-lg font-semibold mb-4">Calorie Intake (14 Days)</h3>
        <CalorieChart data={nutritionData} target={profile?.targetCalories} />
      </Card>

      {/* Strength Progress */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Strength Progress</h3>
          <Select
            options={compoundExercises}
            value={selectedExercise || ''}
            onChange={(e) => setSelectedExercise(parseInt(e.target.value))}
            className="w-48"
          />
        </div>
        <StrengthChart data={strengthData} exerciseName={selectedExerciseName} />
        {strengthData.length >= 2 && (
          <div className="mt-4 pt-4 border-t flex justify-around text-center">
            <div>
              <p className="text-sm text-gray-500">Starting</p>
              <p className="font-bold">{strengthData[0]?.weight} lbs</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Current</p>
              <p className="font-bold">{strengthData[strengthData.length - 1]?.weight} lbs</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Gain</p>
              <p className="font-bold text-success">
                +{(strengthData[strengthData.length - 1]?.weight - strengthData[0]?.weight).toFixed(1)} lbs
              </p>
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}
