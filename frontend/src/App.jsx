import { Routes, Route, NavLink } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import TodayWorkout from './pages/TodayWorkout'
import WorkoutHistory from './pages/WorkoutHistory'
import Nutrition from './pages/Nutrition'
import BodyTracking from './pages/BodyTracking'
import Progress from './pages/Progress'
import Settings from './pages/Settings'

const navItems = [
  { path: '/', label: 'Dashboard', icon: '📊' },
  { path: '/workout', label: 'Workout', icon: '💪' },
  { path: '/workouts', label: 'History', icon: '📅' },
  { path: '/nutrition', label: 'Nutrition', icon: '🍎' },
  { path: '/body', label: 'Body', icon: '⚖️' },
  { path: '/progress', label: 'Progress', icon: '📈' },
  { path: '/settings', label: 'Settings', icon: '⚙️' },
]

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-primary-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold">Fitness Tracker</h1>
        </div>
      </header>

      {/* Main content */}
      <div className="flex-1 flex">
        {/* Desktop sidebar */}
        <nav className="hidden md:flex flex-col w-56 bg-white border-r border-gray-200 p-4">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg mb-1 transition-colors ${
                  isActive
                    ? 'bg-primary-50 text-primary-700 font-medium'
                    : 'text-gray-600 hover:bg-gray-50'
                }`
              }
            >
              <span className="text-xl">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Page content */}
        <main className="flex-1 p-4 md:p-6 max-w-6xl">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/workout" element={<TodayWorkout />} />
            <Route path="/workouts" element={<WorkoutHistory />} />
            <Route path="/nutrition" element={<Nutrition />} />
            <Route path="/body" element={<BodyTracking />} />
            <Route path="/progress" element={<Progress />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex justify-around py-2">
        {navItems.slice(0, 5).map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex flex-col items-center px-3 py-1 ${
                isActive ? 'text-primary-600' : 'text-gray-500'
              }`
            }
          >
            <span className="text-xl">{item.icon}</span>
            <span className="text-xs">{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
