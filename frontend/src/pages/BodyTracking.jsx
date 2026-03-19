import { useEffect, useState } from 'react'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Loading from '../components/ui/Loading'
import WeightChart from '../components/charts/WeightChart'
import { getWeightHistory, getLatestWeight, logWeight, getUserProfile } from '../services/api'
import { formatDate, formatWeight } from '../utils/formatters'

export default function BodyTracking() {
  const [weightHistory, setWeightHistory] = useState([])
  const [latestWeight, setLatestWeight] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showMeasurements, setShowMeasurements] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    weight: '',
    bodyFat: '',
    chest: '',
    waist: '',
    hips: '',
    leftArm: '',
    rightArm: '',
    leftThigh: '',
    rightThigh: '',
    notes: '',
  })

  useEffect(() => {
    fetchData()
  }, [])

  async function fetchData() {
    try {
      const [historyRes, latestRes, profileRes] = await Promise.all([
        getWeightHistory(30),
        getLatestWeight(),
        getUserProfile(),
      ])
      setWeightHistory(historyRes)
      setLatestWeight(latestRes)
      setProfile(profileRes)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!formData.weight) {
      alert('Please enter a weight')
      return
    }
    setSubmitting(true)
    try {
      await logWeight({
        weight: formData.weight,
        ...(formData.bodyFat && { bodyFat: formData.bodyFat }),
        ...(formData.chest && { chest: formData.chest }),
        ...(formData.waist && { waist: formData.waist }),
        ...(formData.hips && { hips: formData.hips }),
        ...(formData.leftArm && { leftArm: formData.leftArm }),
        ...(formData.rightArm && { rightArm: formData.rightArm }),
        ...(formData.leftThigh && { leftThigh: formData.leftThigh }),
        ...(formData.rightThigh && { rightThigh: formData.rightThigh }),
        ...(formData.notes && { notes: formData.notes }),
      })
      await fetchData()
      setFormData({
        weight: '',
        bodyFat: '',
        chest: '',
        waist: '',
        hips: '',
        leftArm: '',
        rightArm: '',
        leftThigh: '',
        rightThigh: '',
        notes: '',
      })
    } catch (err) {
      alert(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <Loading />
  if (error) return <div className="text-danger">Error: {error}</div>

  const weightChange = latestWeight && profile?.startWeight
    ? (latestWeight.weight - profile.startWeight).toFixed(1)
    : null

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <h2 className="text-2xl font-bold text-gray-900">Body Tracking</h2>

      {/* Current Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <p className="text-sm text-gray-500">Current Weight</p>
          <p className="text-2xl font-bold">
            {latestWeight ? formatWeight(latestWeight.weight) : '-'}
          </p>
        </Card>
        <Card>
          <p className="text-sm text-gray-500">Start Weight</p>
          <p className="text-2xl font-bold">
            {profile?.startWeight ? formatWeight(profile.startWeight) : '-'}
          </p>
        </Card>
        <Card>
          <p className="text-sm text-gray-500">Goal Weight</p>
          <p className="text-2xl font-bold">
            {profile?.goalWeight ? formatWeight(profile.goalWeight) : '-'}
          </p>
        </Card>
        <Card>
          <p className="text-sm text-gray-500">Change</p>
          <p className={`text-2xl font-bold ${
            weightChange < 0 ? 'text-success' : weightChange > 0 ? 'text-danger' : ''
          }`}>
            {weightChange ? `${weightChange > 0 ? '+' : ''}${weightChange} lbs` : '-'}
          </p>
        </Card>
      </div>

      {/* Log Weight Form */}
      <Card>
        <h3 className="text-lg font-semibold mb-4">Log Weight</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Weight (lbs)"
              type="number"
              step="0.1"
              min="0"
              required
              placeholder="e.g., 180.5"
              value={formData.weight}
              onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
            />
            <Input
              label="Body Fat % (optional)"
              type="number"
              step="0.1"
              min="0"
              max="100"
              placeholder="e.g., 15"
              value={formData.bodyFat}
              onChange={(e) => setFormData({ ...formData, bodyFat: e.target.value })}
            />
          </div>

          <button
            type="button"
            className="text-sm text-primary-600 hover:underline"
            onClick={() => setShowMeasurements(!showMeasurements)}
          >
            {showMeasurements ? '- Hide measurements' : '+ Add body measurements'}
          </button>

          {showMeasurements && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t">
              <Input
                label="Chest (in)"
                type="number"
                step="0.1"
                value={formData.chest}
                onChange={(e) => setFormData({ ...formData, chest: e.target.value })}
              />
              <Input
                label="Waist (in)"
                type="number"
                step="0.1"
                value={formData.waist}
                onChange={(e) => setFormData({ ...formData, waist: e.target.value })}
              />
              <Input
                label="Hips (in)"
                type="number"
                step="0.1"
                value={formData.hips}
                onChange={(e) => setFormData({ ...formData, hips: e.target.value })}
              />
              <Input
                label="Left Arm (in)"
                type="number"
                step="0.1"
                value={formData.leftArm}
                onChange={(e) => setFormData({ ...formData, leftArm: e.target.value })}
              />
              <Input
                label="Right Arm (in)"
                type="number"
                step="0.1"
                value={formData.rightArm}
                onChange={(e) => setFormData({ ...formData, rightArm: e.target.value })}
              />
              <Input
                label="Left Thigh (in)"
                type="number"
                step="0.1"
                value={formData.leftThigh}
                onChange={(e) => setFormData({ ...formData, leftThigh: e.target.value })}
              />
              <Input
                label="Right Thigh (in)"
                type="number"
                step="0.1"
                value={formData.rightThigh}
                onChange={(e) => setFormData({ ...formData, rightThigh: e.target.value })}
              />
            </div>
          )}

          <Input
            label="Notes (optional)"
            placeholder="How are you feeling?"
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          />

          <Button type="submit" loading={submitting}>
            Log Weight
          </Button>
        </form>
      </Card>

      {/* Weight Chart */}
      <Card>
        <h3 className="text-lg font-semibold mb-4">Weight Trend (30 Days)</h3>
        <WeightChart
          data={weightHistory}
          goalWeight={profile?.goalWeight}
          startWeight={profile?.startWeight}
        />
      </Card>

      {/* Recent Entries */}
      <Card>
        <h3 className="text-lg font-semibold mb-4">Recent Entries</h3>
        {weightHistory.length === 0 ? (
          <p className="text-gray-500">No weight entries yet</p>
        ) : (
          <div className="space-y-2">
            {weightHistory.slice(-10).reverse().map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div>
                  <p className="font-medium">{formatWeight(entry.weight)}</p>
                  <p className="text-sm text-gray-500">{formatDate(entry.date)}</p>
                </div>
                <div className="text-right text-sm text-gray-500">
                  {entry.bodyFat && <p>BF: {entry.bodyFat}%</p>}
                  {entry.notes && <p className="italic">"{entry.notes}"</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
