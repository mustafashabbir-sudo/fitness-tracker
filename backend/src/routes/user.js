import { Router } from 'express';

const router = Router();

// GET /api/user/profile - Get user profile and goals
router.get('/profile', async (req, res, next) => {
  try {
    let user = await req.prisma.user.findFirst({
      where: { id: 1 },
    });

    if (!user) {
      user = await req.prisma.user.create({
        data: {
          name: 'Mustafa',
          targetCalories: 2000,
          targetProtein: 150,
          targetCarbs: 200,
          targetFat: 65,
          workoutSplit: 'push_pull_legs',
          weightUnit: 'lbs',
        },
      });
    }

    res.json(user);
  } catch (error) {
    next(error);
  }
});

// PUT /api/user/profile - Update profile/goals
router.put('/profile', async (req, res, next) => {
  try {
    const {
      name,
      targetCalories,
      targetProtein,
      targetCarbs,
      targetFat,
      startWeight,
      goalWeight,
      workoutSplit,
      weightUnit,
    } = req.body;

    const user = await req.prisma.user.update({
      where: { id: 1 },
      data: {
        ...(name && { name }),
        ...(targetCalories && { targetCalories: parseInt(targetCalories) }),
        ...(targetProtein && { targetProtein: parseInt(targetProtein) }),
        ...(targetCarbs && { targetCarbs: parseInt(targetCarbs) }),
        ...(targetFat && { targetFat: parseInt(targetFat) }),
        ...(startWeight && { startWeight: parseFloat(startWeight) }),
        ...(goalWeight && { goalWeight: parseFloat(goalWeight) }),
        ...(workoutSplit && { workoutSplit }),
        ...(weightUnit && { weightUnit }),
      },
    });

    res.json(user);
  } catch (error) {
    next(error);
  }
});

export default router;
