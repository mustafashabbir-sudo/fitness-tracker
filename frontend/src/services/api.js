const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;

  const config = {
    headers: {
      'Content-Type': 'application/json',
    },
    ...options,
  };

  if (config.body && typeof config.body === 'object') {
    config.body = JSON.stringify(config.body);
  }

  const response = await fetch(url, config);

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || 'Request failed');
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

// Dashboard
export const getDashboardStats = () => request('/dashboard/stats');
export const getWeightTrend = (days = 30) => request(`/dashboard/weight-trend?days=${days}`);
export const getThisWeek = () => request('/dashboard/this-week');
export const getStreak = () => request('/dashboard/streak');
export const getNutritionTrend = (days = 7) => request(`/dashboard/nutrition-trend?days=${days}`);
export const getStrengthProgress = (exerciseId) => request(`/dashboard/strength/${exerciseId}`);

// Workouts
export const getTodayWorkout = () => request('/workouts/today');
export const getWorkoutByDate = (date) => request(`/workouts/date/${date}`);
export const getWorkoutById = (id) => request(`/workouts/${id}`);
export const getWorkoutHistory = (limit = 30, offset = 0) =>
  request(`/workouts/history?limit=${limit}&offset=${offset}`);
export const logExercise = (workoutId, data) =>
  request(`/workouts/${workoutId}/log`, { method: 'POST', body: data });
export const completeWorkout = (workoutId, data) =>
  request(`/workouts/${workoutId}/complete`, { method: 'PATCH', body: data });
export const skipWorkout = (workoutId, data) =>
  request(`/workouts/${workoutId}/skip`, { method: 'PATCH', body: data });

// Exercises
export const getExercises = (filters = {}) => {
  const params = new URLSearchParams(filters).toString();
  return request(`/exercises${params ? `?${params}` : ''}`);
};
export const getExercise = (id) => request(`/exercises/${id}`);
export const createExercise = (data) =>
  request('/exercises', { method: 'POST', body: data });

// Meals
export const getMeals = (date) => request(`/meals?date=${date}`);
export const getMealSummary = (date) => request(`/meals/summary?date=${date}`);
export const createMeal = (data) => request('/meals', { method: 'POST', body: data });
export const updateMeal = (id, data) =>
  request(`/meals/${id}`, { method: 'PUT', body: data });
export const deleteMeal = (id) => request(`/meals/${id}`, { method: 'DELETE' });

// Weight
export const getWeightHistory = (limit = 30) => request(`/weight?limit=${limit}`);
export const getLatestWeight = () => request('/weight/latest');
export const logWeight = (data) => request('/weight', { method: 'POST', body: data });

// User
export const getUserProfile = () => request('/user/profile');
export const updateUserProfile = (data) =>
  request('/user/profile', { method: 'PUT', body: data });
