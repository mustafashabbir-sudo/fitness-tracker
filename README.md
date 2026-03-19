# Fitness Tracker

A personal fitness tracking web app for body recomposition (weight loss + muscle building).

## Features

- **Workout Recommendations**: Daily Push/Pull/Legs workout plans with exercise suggestions
- **Exercise Logging**: Track sets, reps, weight, and energy level for each exercise
- **Nutrition Tracking**: Log meals with calories and macros (protein, carbs, fat)
- **Body Tracking**: Log weight and body measurements over time
- **Progress Visualization**: Charts for weight trend, strength progression, and calorie adherence
- **Dashboard**: At-a-glance summary of your fitness journey

## Tech Stack

- **Frontend**: React + Vite + TailwindCSS + Recharts
- **Backend**: Node.js + Express + Prisma + SQLite

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Backend Setup

```bash
cd backend
npm install
npx prisma migrate dev
npm run db:seed
npm run dev
```

The backend runs on http://localhost:3001

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on http://localhost:5173

## Project Structure

```
fitness-tracker/
├── frontend/
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Route pages
│   │   ├── hooks/          # Custom React hooks
│   │   ├── services/       # API client
│   │   └── utils/          # Utility functions
│   └── ...
├── backend/
│   ├── prisma/             # Database schema & migrations
│   ├── src/
│   │   ├── routes/         # API endpoints
│   │   ├── services/       # Business logic
│   │   └── middleware/     # Express middleware
│   └── ...
└── README.md
```

## API Endpoints

### Workouts
- `GET /api/workouts/today` - Get today's workout
- `POST /api/workouts/:id/log` - Log exercise completion
- `PATCH /api/workouts/:id/complete` - Mark workout complete

### Nutrition
- `GET /api/meals?date=YYYY-MM-DD` - Get meals for date
- `POST /api/meals` - Log a meal
- `GET /api/meals/summary?date=YYYY-MM-DD` - Daily nutrition totals

### Body Tracking
- `GET /api/weight` - Get weight history
- `POST /api/weight` - Log weight/measurements

### Dashboard
- `GET /api/dashboard/stats` - Summary stats
- `GET /api/dashboard/weight-trend` - Weight chart data

## Deployment

### Backend (Railway)
1. Connect repo to Railway
2. Set `DATABASE_URL=file:./prod.db`
3. Deploy with Prisma migrations

### Frontend (Vercel)
1. Connect repo to Vercel
2. Set `VITE_API_URL=<railway-url>/api`
3. Auto-deploy on push

## License

MIT
