import { useEffect, useState } from 'react'
import { format, addDays, subDays } from 'date-fns'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Input, { Select, TextArea } from '../components/ui/Input'
import Modal from '../components/ui/Modal'
import Loading from '../components/ui/Loading'
import ProgressBar from '../components/ui/ProgressBar'
import MacroChart from '../components/charts/MacroChart'
import { getMeals, getMealSummary, createMeal, deleteMeal } from '../services/api'

const MEAL_TYPES = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
  { value: 'snack', label: 'Snack' },
]

export default function Nutrition() {
  const [date, setDate] = useState(new Date())
  const [meals, setMeals] = useState([])
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [formData, setFormData] = useState({
    mealType: 'breakfast',
    name: '',
    calories: '',
    protein: '',
    carbs: '',
    fat: '',
    notes: '',
  })
  const [submitting, setSubmitting] = useState(false)

  const dateStr = format(date, 'yyyy-MM-dd')

  useEffect(() => {
    fetchData()
  }, [dateStr])

  async function fetchData() {
    setLoading(true)
    try {
      const [mealsRes, summaryRes] = await Promise.all([
        getMeals(dateStr),
        getMealSummary(dateStr),
      ])
      setMeals(mealsRes)
      setSummary(summaryRes)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitting(true)
    try {
      await createMeal({
        date: dateStr,
        ...formData,
      })
      await fetchData()
      setShowModal(false)
      setFormData({
        mealType: 'breakfast',
        name: '',
        calories: '',
        protein: '',
        carbs: '',
        fat: '',
        notes: '',
      })
    } catch (err) {
      alert(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this meal?')) return
    try {
      await deleteMeal(id)
      await fetchData()
    } catch (err) {
      alert(err.message)
    }
  }

  if (loading) return <Loading />
  if (error) return <div className="text-danger">Error: {error}</div>

  const mealsByType = MEAL_TYPES.map((type) => ({
    ...type,
    meals: meals.filter((m) => m.mealType === type.value),
  }))

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Nutrition</h2>
        <Button onClick={() => setShowModal(true)}>Add Meal</Button>
      </div>

      {/* Date Navigation */}
      <Card className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => setDate(subDays(date, 1))}>
          &larr; Prev
        </Button>
        <span className="font-medium">{format(date, 'EEEE, MMM d, yyyy')}</span>
        <Button variant="ghost" onClick={() => setDate(addDays(date, 1))}>
          Next &rarr;
        </Button>
      </Card>

      {/* Daily Summary */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <h3 className="text-lg font-semibold mb-4">Daily Totals</h3>
          <div className="space-y-4">
            <ProgressBar
              label="Calories"
              value={summary?.calories || 0}
              max={summary?.targets?.calories || 2000}
              color="auto"
            />
            <ProgressBar
              label="Protein"
              value={summary?.protein || 0}
              max={summary?.targets?.protein || 150}
              color="primary"
            />
            <ProgressBar
              label="Carbs"
              value={summary?.carbs || 0}
              max={summary?.targets?.carbs || 200}
              color="success"
            />
            <ProgressBar
              label="Fat"
              value={summary?.fat || 0}
              max={summary?.targets?.fat || 65}
              color="warning"
            />
          </div>
        </Card>

        <Card>
          <h3 className="text-lg font-semibold mb-4">Macro Distribution</h3>
          <MacroChart
            protein={summary?.protein || 0}
            carbs={summary?.carbs || 0}
            fat={summary?.fat || 0}
          />
        </Card>
      </div>

      {/* Meals by Type */}
      <div className="space-y-4">
        {mealsByType.map((type) => (
          <Card key={type.value}>
            <h3 className="font-semibold text-gray-700 mb-3">{type.label}</h3>
            {type.meals.length === 0 ? (
              <p className="text-sm text-gray-400">No {type.label.toLowerCase()} logged</p>
            ) : (
              <div className="space-y-2">
                {type.meals.map((meal) => (
                  <div
                    key={meal.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div>
                      <p className="font-medium">{meal.name}</p>
                      <p className="text-sm text-gray-500">
                        {meal.calories} cal | P: {Math.round(meal.protein)}g | C: {Math.round(meal.carbs)}g | F: {Math.round(meal.fat)}g
                      </p>
                    </div>
                    <button
                      onClick={() => handleDelete(meal.id)}
                      className="text-gray-400 hover:text-danger"
                    >
                      &times;
                    </button>
                  </div>
                ))}
              </div>
            )}
          </Card>
        ))}
      </div>

      {/* Add Meal Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add Meal">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select
            label="Meal Type"
            options={MEAL_TYPES}
            value={formData.mealType}
            onChange={(e) => setFormData({ ...formData, mealType: e.target.value })}
          />
          <Input
            label="Food Name"
            required
            placeholder="e.g., Grilled Chicken Breast"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Calories"
              type="number"
              required
              min="0"
              value={formData.calories}
              onChange={(e) => setFormData({ ...formData, calories: e.target.value })}
            />
            <Input
              label="Protein (g)"
              type="number"
              required
              min="0"
              step="0.1"
              value={formData.protein}
              onChange={(e) => setFormData({ ...formData, protein: e.target.value })}
            />
            <Input
              label="Carbs (g)"
              type="number"
              required
              min="0"
              step="0.1"
              value={formData.carbs}
              onChange={(e) => setFormData({ ...formData, carbs: e.target.value })}
            />
            <Input
              label="Fat (g)"
              type="number"
              required
              min="0"
              step="0.1"
              value={formData.fat}
              onChange={(e) => setFormData({ ...formData, fat: e.target.value })}
            />
          </div>
          <TextArea
            label="Notes (optional)"
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          />
          <div className="flex gap-2 pt-4">
            <Button
              type="button"
              variant="secondary"
              className="flex-1"
              onClick={() => setShowModal(false)}
            >
              Cancel
            </Button>
            <Button type="submit" className="flex-1" loading={submitting}>
              Add Meal
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
