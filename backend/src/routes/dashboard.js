import { Router } from 'express';

const router = Router();

// GET /api/dashboard/stats - Summary cards data
router.get('/stats', async (req, res, next) => {
  try {
    // Get latest weight
    const latestWeight = await req.prisma.weightLog.findFirst({
      where: { userId: 1 },
      orderBy: { date: 'desc' },
    });

    // Get weekly average calories
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const weeklyMeals = await req.prisma.meal.findMany({
      where: {
        userId: 1,
        date: { gte: weekAgo },
      },
    });

    const dailyCalories = {};
    weeklyMeals.forEach((meal) => {
      const dateKey = meal.date.toISOString().split('T')[0];
      dailyCalories[dateKey] = (dailyCalories[dateKey] || 0) + meal.calories;
    });

    const calorieValues = Object.values(dailyCalories);
    const avgCalories = calorieValues.length > 0
      ? Math.round(calorieValues.reduce((a, b) => a + b, 0) / calorieValues.length)
      : 0;

    // Get total workouts completed
    const totalWorkouts = await req.prisma.workoutPlan.count({
      where: {
        userId: 1,
        status: { in: ['completed', 'partial'] },
      },
    });

    // Calculate current streak
    const workouts = await req.prisma.workoutPlan.findMany({
      where: {
        userId: 1,
        status: { in: ['completed', 'partial'] },
      },
      orderBy: { date: 'desc' },
      take: 30,
    });

    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);

    for (const workout of workouts) {
      const workoutDate = new Date(workout.date);
      workoutDate.setHours(0, 0, 0, 0);

      const dayDiff = Math.floor((currentDate - workoutDate) / (1000 * 60 * 60 * 24));

      if (dayDiff <= 1) {
        streak++;
        currentDate = workoutDate;
      } else {
        break;
      }
    }

    // Get user targets
    const user = await req.prisma.user.findFirst({ where: { id: 1 } });

    res.json({
      currentWeight: latestWeight?.weight || null,
      goalWeight: user?.goalWeight || null,
      startWeight: user?.startWeight || null,
      avgCalories,
      targetCalories: user?.targetCalories || 2000,
      totalWorkouts,
      currentStreak: streak,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/dashboard/weight-trend - Weight chart data
router.get('/weight-trend', async (req, res, next) => {
  try {
    const { days = 30 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const weights = await req.prisma.weightLog.findMany({
      where: {
        userId: 1,
        date: { gte: startDate },
      },
      orderBy: { date: 'asc' },
    });

    const data = weights.map((w) => ({
      date: w.date.toISOString().split('T')[0],
      weight: w.weight,
      bodyFat: w.bodyFat,
    }));

    res.json(data);
  } catch (error) {
    next(error);
  }
});

// GET /api/dashboard/strength/:exerciseId - Strength progression
router.get('/strength/:exerciseId', async (req, res, next) => {
  try {
    const exerciseId = parseInt(req.params.exerciseId);
    const { limit = 20 } = req.query;

    const logs = await req.prisma.workoutLog.findMany({
      where: {
        exerciseId,
        weightUsed: { not: null },
        workoutPlan: { userId: 1 },
      },
      orderBy: { createdAt: 'asc' },
      take: parseInt(limit),
      include: {
        workoutPlan: {
          select: { date: true },
        },
      },
    });

    const data = logs.map((log) => ({
      date: log.workoutPlan.date.toISOString().split('T')[0],
      weight: log.weightUsed,
      sets: log.setsCompleted,
      reps: log.repsPerSet,
    }));

    res.json(data);
  } catch (error) {
    next(error);
  }
});

// GET /api/dashboard/nutrition-trend - Weekly nutrition data
router.get('/nutrition-trend', async (req, res, next) => {
  try {
    const { days = 7 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const meals = await req.prisma.meal.findMany({
      where: {
        userId: 1,
        date: { gte: startDate },
      },
      orderBy: { date: 'asc' },
    });

    // Aggregate by date
    const dailyTotals = {};
    meals.forEach((meal) => {
      const dateKey = meal.date.toISOString().split('T')[0];
      if (!dailyTotals[dateKey]) {
        dailyTotals[dateKey] = { calories: 0, protein: 0, carbs: 0, fat: 0 };
      }
      dailyTotals[dateKey].calories += meal.calories;
      dailyTotals[dateKey].protein += meal.protein;
      dailyTotals[dateKey].carbs += meal.carbs;
      dailyTotals[dateKey].fat += meal.fat;
    });

    const data = Object.entries(dailyTotals).map(([date, totals]) => ({
      date,
      ...totals,
    }));

    res.json(data);
  } catch (error) {
    next(error);
  }
});

// GET /api/dashboard/streak - Current streak info
router.get('/streak', async (req, res, next) => {
  try {
    const workouts = await req.prisma.workoutPlan.findMany({
      where: {
        userId: 1,
        status: { in: ['completed', 'partial'] },
      },
      orderBy: { date: 'desc' },
      take: 60,
    });

    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);

    // Calculate current streak
    for (const workout of workouts) {
      const workoutDate = new Date(workout.date);
      workoutDate.setHours(0, 0, 0, 0);

      const dayDiff = Math.floor((currentDate - workoutDate) / (1000 * 60 * 60 * 24));

      if (dayDiff <= 1) {
        currentStreak++;
        currentDate = workoutDate;
      } else {
        break;
      }
    }

    // Calculate longest streak
    let lastDate = null;
    for (const workout of workouts.reverse()) {
      const workoutDate = new Date(workout.date);
      workoutDate.setHours(0, 0, 0, 0);

      if (!lastDate) {
        tempStreak = 1;
      } else {
        const dayDiff = Math.floor((workoutDate - lastDate) / (1000 * 60 * 60 * 24));
        if (dayDiff <= 1) {
          tempStreak++;
        } else {
          longestStreak = Math.max(longestStreak, tempStreak);
          tempStreak = 1;
        }
      }
      lastDate = workoutDate;
    }
    longestStreak = Math.max(longestStreak, tempStreak);

    res.json({
      currentStreak,
      longestStreak,
      totalWorkouts: workouts.length,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/dashboard/this-week - This week's workout completion
router.get('/this-week', async (req, res, next) => {
  try {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    startOfWeek.setHours(0, 0, 0, 0);

    const workouts = await req.prisma.workoutPlan.findMany({
      where: {
        userId: 1,
        date: { gte: startOfWeek },
      },
      orderBy: { date: 'asc' },
    });

    const weekData = [];
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);

      const workout = workouts.find((w) => {
        const wDate = new Date(w.date);
        return wDate.toDateString() === date.toDateString();
      });

      weekData.push({
        day: days[i],
        date: date.toISOString().split('T')[0],
        type: workout?.type || null,
        status: workout?.status || null,
      });
    }

    res.json(weekData);
  } catch (error) {
    next(error);
  }
});

export default router;
