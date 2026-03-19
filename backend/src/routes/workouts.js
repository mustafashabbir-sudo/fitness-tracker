import { Router } from 'express';
import { createOrGetWorkout } from '../services/workoutRecommender.js';

const router = Router();

// GET /api/workouts/today - Get/generate today's workout
router.get('/today', async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const workout = await createOrGetWorkout(req.prisma, 1, today);
    res.json(workout);
  } catch (error) {
    next(error);
  }
});

// GET /api/workouts/:date - Get workout for specific date
router.get('/date/:date', async (req, res, next) => {
  try {
    const date = new Date(req.params.date);
    date.setHours(0, 0, 0, 0);

    const workout = await createOrGetWorkout(req.prisma, 1, date);
    res.json(workout);
  } catch (error) {
    next(error);
  }
});

// GET /api/workouts/history - Get workout history
router.get('/history', async (req, res, next) => {
  try {
    const { limit = 30, offset = 0 } = req.query;

    const workouts = await req.prisma.workoutPlan.findMany({
      where: { userId: 1 },
      orderBy: { date: 'desc' },
      take: parseInt(limit),
      skip: parseInt(offset),
      include: {
        exercises: {
          include: { exercise: true },
          orderBy: { order: 'asc' },
        },
        logs: true,
      },
    });

    res.json(workouts);
  } catch (error) {
    next(error);
  }
});

// GET /api/workouts/:id - Get single workout by ID
router.get('/:id', async (req, res, next) => {
  try {
    const workout = await req.prisma.workoutPlan.findUnique({
      where: { id: parseInt(req.params.id) },
      include: {
        exercises: {
          include: { exercise: true },
          orderBy: { order: 'asc' },
        },
        logs: {
          include: { exercise: true },
        },
      },
    });

    if (!workout) {
      return res.status(404).json({ error: 'Workout not found' });
    }

    res.json(workout);
  } catch (error) {
    next(error);
  }
});

// POST /api/workouts/:id/log - Log completed exercise
router.post('/:id/log', async (req, res, next) => {
  try {
    const workoutId = parseInt(req.params.id);
    const { exerciseId, setsCompleted, repsPerSet, weightUsed, notes, energyLevel } = req.body;

    // Check if log already exists for this exercise in this workout
    const existingLog = await req.prisma.workoutLog.findFirst({
      where: {
        workoutPlanId: workoutId,
        exerciseId: parseInt(exerciseId),
      },
    });

    let log;
    if (existingLog) {
      log = await req.prisma.workoutLog.update({
        where: { id: existingLog.id },
        data: {
          setsCompleted: parseInt(setsCompleted),
          repsPerSet: JSON.stringify(repsPerSet),
          weightUsed: weightUsed ? parseFloat(weightUsed) : null,
          notes,
          energyLevel: energyLevel ? parseInt(energyLevel) : null,
        },
        include: { exercise: true },
      });
    } else {
      log = await req.prisma.workoutLog.create({
        data: {
          workoutPlanId: workoutId,
          exerciseId: parseInt(exerciseId),
          setsCompleted: parseInt(setsCompleted),
          repsPerSet: JSON.stringify(repsPerSet),
          weightUsed: weightUsed ? parseFloat(weightUsed) : null,
          notes,
          energyLevel: energyLevel ? parseInt(energyLevel) : null,
        },
        include: { exercise: true },
      });
    }

    res.status(201).json(log);
  } catch (error) {
    next(error);
  }
});

// PATCH /api/workouts/:id/complete - Mark workout complete/partial
router.patch('/:id/complete', async (req, res, next) => {
  try {
    const { status, notes } = req.body;

    const workout = await req.prisma.workoutPlan.update({
      where: { id: parseInt(req.params.id) },
      data: {
        status: status || 'completed',
        notes,
        completedAt: new Date(),
      },
      include: {
        exercises: {
          include: { exercise: true },
        },
        logs: true,
      },
    });

    res.json(workout);
  } catch (error) {
    next(error);
  }
});

// PATCH /api/workouts/:id/skip - Skip workout
router.patch('/:id/skip', async (req, res, next) => {
  try {
    const { notes } = req.body;

    const workout = await req.prisma.workoutPlan.update({
      where: { id: parseInt(req.params.id) },
      data: {
        status: 'skipped',
        notes,
      },
    });

    res.json(workout);
  } catch (error) {
    next(error);
  }
});

export default router;
