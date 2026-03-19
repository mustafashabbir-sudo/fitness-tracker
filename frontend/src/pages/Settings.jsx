import { useEffect, useState } from 'react'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Input, { Select } from '../components/ui/Input'
import Loading from '../components/ui/Loading'
import { getUserProfile, updateUserProfile } from '../services/api'

const WORKOUT_SPLITS = [
  { value: 'push_pull_legs', label: 'Push/Pull/Legs (6-day)' },
  { value: 'upper_lower', label: 'Upper/Lower (4-day)' },
  { value: 'full_body', label: 'Full Body (3-day)' },
]

const WEIGHT_UNITS = [
  { value: 'lbs', label: 'Pounds (lbs)' },
  { value: 'kg', label: 'Kilograms (kg)' },
]

export default function Settings() {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    targetCalories: '',
    targetProtein: '',
    targetCarbs: '',
    targetFat: '',
    startWeight: '',
    goalWeight: '',
    workoutSplit: '',
    weightUnit: '',
  })

  useEffect(() => {
    fetchProfile()
  }, [])

  async function fetchProfile() {
    try {
      const data = await getUserProfile()
      setProfile(data)
      setFormData({
        name: data.name || '',
        targetCalories: data.targetCalories || '',
        targetProtein: data.targetProtein || '',
        targetCarbs: data.targetCarbs || '',
        targetFat: data.targetFat || '',
        startWeight: data.startWeight || '',
        goalWeight: data.goalWeight || '',
        workoutSplit: data.workoutSplit || 'push_pull_legs',
        weightUnit: data.weightUnit || 'lbs',
      })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setSuccess(false)
    try {
      await updateUserProfile(formData)
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      alert(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Loading />
  if (error) return <div className="text-danger">Error: {error}</div>

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <h2 className="text-2xl font-bold text-gray-900">Settings</h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Profile */}
        <Card>
          <h3 className="text-lg font-semibold mb-4">Profile</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <Input
              label="Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
            <Select
              label="Weight Unit"
              options={WEIGHT_UNITS}
              value={formData.weightUnit}
              onChange={(e) => setFormData({ ...formData, weightUnit: e.target.value })}
            />
          </div>
        </Card>

        {/* Weight Goals */}
        <Card>
          <h3 className="text-lg font-semibold mb-4">Weight Goals</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <Input
              label={`Start Weight (${formData.weightUnit})`}
              type="number"
              step="0.1"
              value={formData.startWeight}
              onChange={(e) => setFormData({ ...formData, startWeight: e.target.value })}
              placeholder="Your starting weight"
            />
            <Input
              label={`Goal Weight (${formData.weightUnit})`}
              type="number"
              step="0.1"
              value={formData.goalWeight}
              onChange={(e) => setFormData({ ...formData, goalWeight: e.target.value })}
              placeholder="Your target weight"
            />
          </div>
        </Card>

        {/* Nutrition Targets */}
        <Card>
          <h3 className="text-lg font-semibold mb-4">Daily Nutrition Targets</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Input
              label="Calories"
              type="number"
              min="0"
              value={formData.targetCalories}
              onChange={(e) => setFormData({ ...formData, targetCalories: e.target.value })}
            />
            <Input
              label="Protein (g)"
              type="number"
              min="0"
              value={formData.targetProtein}
              onChange={(e) => setFormData({ ...formData, targetProtein: e.target.value })}
            />
            <Input
              label="Carbs (g)"
              type="number"
              min="0"
              value={formData.targetCarbs}
              onChange={(e) => setFormData({ ...formData, targetCarbs: e.target.value })}
            />
            <Input
              label="Fat (g)"
              type="number"
              min="0"
              value={formData.targetFat}
              onChange={(e) => setFormData({ ...formData, targetFat: e.target.value })}
            />
          </div>
          <p className="text-sm text-gray-500 mt-2">
            Tip: For body recomposition, aim for 1g protein per lb of bodyweight.
          </p>
        </Card>

        {/* Workout Preferences */}
        <Card>
          <h3 className="text-lg font-semibold mb-4">Workout Preferences</h3>
          <Select
            label="Workout Split"
            options={WORKOUT_SPLITS}
            value={formData.workoutSplit}
            onChange={(e) => setFormData({ ...formData, workoutSplit: e.target.value })}
          />
        </Card>

        {/* Save Button */}
        <div className="flex items-center gap-4">
          <Button type="submit" loading={saving}>
            Save Settings
          </Button>
          {success && (
            <span className="text-success font-medium">Settings saved successfully!</span>
          )}
        </div>
      </form>
    </div>
  )
}
