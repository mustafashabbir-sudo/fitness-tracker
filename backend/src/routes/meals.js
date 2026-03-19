import { Router } from 'express';

const router = Router();

// GET /api/meals - Get meals for date
router.get('/', async (req, res, next) => {
  try {
    const { date } = req.query;
    const queryDate = date ? new Date(date) : new Date();

    const startOfDay = new Date(queryDate);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(queryDate);
    endOfDay.setHours(23, 59, 59, 999);

    const meals = await req.prisma.meal.findMany({
      where: {
        userId: 1,
        date: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    res.json(meals);
  } catch (error) {
    next(error);
  }
});

// GET /api/meals/summary - Daily nutrition totals
router.get('/summary', async (req, res, next) => {
  try {
    const { date } = req.query;
    const queryDate = date ? new Date(date) : new Date();

    const startOfDay = new Date(queryDate);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(queryDate);
    endOfDay.setHours(23, 59, 59, 999);

    const meals = await req.prisma.meal.findMany({
      where: {
        userId: 1,
        date: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
    });

    const summary = meals.reduce(
      (acc, meal) => ({
        calories: acc.calories + meal.calories,
        protein: acc.protein + meal.protein,
        carbs: acc.carbs + meal.carbs,
        fat: acc.fat + meal.fat,
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );

    const user = await req.prisma.user.findFirst({ where: { id: 1 } });

    res.json({
      ...summary,
      targets: {
        calories: user?.targetCalories || 2000,
        protein: user?.targetProtein || 150,
        carbs: user?.targetCarbs || 200,
        fat: user?.targetFat || 65,
      },
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/meals - Log a meal
router.post('/', async (req, res, next) => {
  try {
    const { date, mealType, name, calories, protein, carbs, fat, notes } = req.body;

    const mealDate = date ? new Date(date) : new Date();
    mealDate.setHours(12, 0, 0, 0);

    const meal = await req.prisma.meal.create({
      data: {
        userId: 1,
        date: mealDate,
        mealType,
        name,
        calories: parseInt(calories),
        protein: parseFloat(protein),
        carbs: parseFloat(carbs),
        fat: parseFloat(fat),
        notes,
      },
    });

    res.status(201).json(meal);
  } catch (error) {
    next(error);
  }
});

// PUT /api/meals/:id - Update meal
router.put('/:id', async (req, res, next) => {
  try {
    const { mealType, name, calories, protein, carbs, fat, notes } = req.body;

    const meal = await req.prisma.meal.update({
      where: { id: parseInt(req.params.id) },
      data: {
        ...(mealType && { mealType }),
        ...(name && { name }),
        ...(calories && { calories: parseInt(calories) }),
        ...(protein && { protein: parseFloat(protein) }),
        ...(carbs && { carbs: parseFloat(carbs) }),
        ...(fat && { fat: parseFloat(fat) }),
        ...(notes !== undefined && { notes }),
      },
    });

    res.json(meal);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/meals/:id - Delete meal
router.delete('/:id', async (req, res, next) => {
  try {
    await req.prisma.meal.delete({
      where: { id: parseInt(req.params.id) },
    });

    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

export default router;
