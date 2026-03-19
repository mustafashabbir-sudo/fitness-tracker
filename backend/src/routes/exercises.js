import { Router } from 'express';

const router = Router();

// GET /api/exercises - List all exercises
router.get('/', async (req, res, next) => {
  try {
    const { muscleGroup, category } = req.query;
    const where = {};

    if (muscleGroup) where.muscleGroup = muscleGroup;
    if (category) where.category = category;

    const exercises = await req.prisma.exercise.findMany({
      where,
      orderBy: [{ muscleGroup: 'asc' }, { name: 'asc' }],
    });

    res.json(exercises);
  } catch (error) {
    next(error);
  }
});

// GET /api/exercises/:id - Get single exercise
router.get('/:id', async (req, res, next) => {
  try {
    const exercise = await req.prisma.exercise.findUnique({
      where: { id: parseInt(req.params.id) },
    });

    if (!exercise) {
      return res.status(404).json({ error: 'Exercise not found' });
    }

    res.json(exercise);
  } catch (error) {
    next(error);
  }
});

// POST /api/exercises - Create custom exercise
router.post('/', async (req, res, next) => {
  try {
    const { name, muscleGroup, category, defaultSets, defaultReps, restSeconds, instructions } = req.body;

    const exercise = await req.prisma.exercise.create({
      data: {
        name,
        muscleGroup,
        category: category || 'compound',
        defaultSets: defaultSets || 3,
        defaultReps: defaultReps || '8-12',
        restSeconds: restSeconds || 90,
        instructions,
      },
    });

    res.status(201).json(exercise);
  } catch (error) {
    next(error);
  }
});

export default router;
