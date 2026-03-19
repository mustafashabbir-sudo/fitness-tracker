import { Router } from 'express';

const router = Router();

// GET /api/weight - Get weight history
router.get('/', async (req, res, next) => {
  try {
    const { limit = 30 } = req.query;

    const weightLogs = await req.prisma.weightLog.findMany({
      where: { userId: 1 },
      orderBy: { date: 'desc' },
      take: parseInt(limit),
    });

    res.json(weightLogs.reverse());
  } catch (error) {
    next(error);
  }
});

// GET /api/weight/latest - Get latest weight entry
router.get('/latest', async (req, res, next) => {
  try {
    const latest = await req.prisma.weightLog.findFirst({
      where: { userId: 1 },
      orderBy: { date: 'desc' },
    });

    res.json(latest || null);
  } catch (error) {
    next(error);
  }
});

// POST /api/weight - Log weight/measurements
router.post('/', async (req, res, next) => {
  try {
    const {
      date,
      weight,
      bodyFat,
      chest,
      waist,
      hips,
      leftArm,
      rightArm,
      leftThigh,
      rightThigh,
      notes,
    } = req.body;

    const logDate = date ? new Date(date) : new Date();
    logDate.setHours(0, 0, 0, 0);

    const weightLog = await req.prisma.weightLog.upsert({
      where: {
        userId_date: {
          userId: 1,
          date: logDate,
        },
      },
      update: {
        weight: parseFloat(weight),
        ...(bodyFat && { bodyFat: parseFloat(bodyFat) }),
        ...(chest && { chest: parseFloat(chest) }),
        ...(waist && { waist: parseFloat(waist) }),
        ...(hips && { hips: parseFloat(hips) }),
        ...(leftArm && { leftArm: parseFloat(leftArm) }),
        ...(rightArm && { rightArm: parseFloat(rightArm) }),
        ...(leftThigh && { leftThigh: parseFloat(leftThigh) }),
        ...(rightThigh && { rightThigh: parseFloat(rightThigh) }),
        ...(notes !== undefined && { notes }),
      },
      create: {
        userId: 1,
        date: logDate,
        weight: parseFloat(weight),
        ...(bodyFat && { bodyFat: parseFloat(bodyFat) }),
        ...(chest && { chest: parseFloat(chest) }),
        ...(waist && { waist: parseFloat(waist) }),
        ...(hips && { hips: parseFloat(hips) }),
        ...(leftArm && { leftArm: parseFloat(leftArm) }),
        ...(rightArm && { rightArm: parseFloat(rightArm) }),
        ...(leftThigh && { leftThigh: parseFloat(leftThigh) }),
        ...(rightThigh && { rightThigh: parseFloat(rightThigh) }),
        ...(notes && { notes }),
      },
    });

    res.status(201).json(weightLog);
  } catch (error) {
    next(error);
  }
});

export default router;
