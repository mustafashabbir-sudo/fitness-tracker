// Workout type rotation for push/pull/legs split
const PPL_ROTATION = ['push', 'pull', 'legs', 'push', 'pull', 'legs', 'rest'];

// Exercise selections by workout type
const WORKOUT_TEMPLATES = {
  push: {
    compound: ['Bench Press', 'Incline Bench Press', 'Overhead Press', 'Dumbbell Shoulder Press'],
    isolation: ['Lateral Raises', 'Tricep Pushdowns', 'Dumbbell Flyes', 'Skull Crushers', 'Cable Crossover'],
  },
  pull: {
    compound: ['Deadlift', 'Barbell Rows', 'Pull-Ups', 'Lat Pulldowns', 'Seated Cable Rows', 'Dumbbell Rows'],
    isolation: ['Barbell Curls', 'Hammer Curls', 'Face Pulls', 'Rear Delt Flyes', 'Cable Curls'],
  },
  legs: {
    compound: ['Squats', 'Leg Press', 'Romanian Deadlift', 'Bulgarian Split Squats', 'Hip Thrusts', 'Lunges'],
    isolation: ['Leg Curls', 'Leg Extensions', 'Calf Raises'],
  },
};

export async function determineWorkoutType(prisma, userId, date) {
  // Get last 7 days of workouts
  const weekAgo = new Date(date);
  weekAgo.setDate(weekAgo.getDate() - 7);

  const recentWorkouts = await prisma.workoutPlan.findMany({
    where: {
      userId,
      date: { gte: weekAgo, lt: date },
      status: { not: 'skipped' },
    },
    orderBy: { date: 'desc' },
  });

  // If no recent workouts, start with push
  if (recentWorkouts.length === 0) {
    return 'push';
  }

  // Get the most recent workout type
  const lastWorkout = recentWorkouts[0];
  const lastType = lastWorkout.type;

  // Determine next type in rotation
  const currentIndex = PPL_ROTATION.indexOf(lastType);
  const nextIndex = (currentIndex + 1) % PPL_ROTATION.length;

  return PPL_ROTATION[nextIndex];
}

export async function generateWorkoutPlan(prisma, userId, date, workoutType) {
  if (workoutType === 'rest') {
    return {
      type: 'rest',
      exercises: [],
    };
  }

  const template = WORKOUT_TEMPLATES[workoutType];
  const exercises = [];

  // Get all exercises that match the template
  const allExercises = await prisma.exercise.findMany();
  const exerciseMap = new Map(allExercises.map((e) => [e.name, e]));

  // Select 2-3 compound exercises
  const compoundNames = template.compound.slice(0, 3);
  for (const name of compoundNames) {
    const exercise = exerciseMap.get(name);
    if (exercise) {
      exercises.push({
        exerciseId: exercise.id,
        exercise,
        plannedSets: exercise.defaultSets,
        plannedReps: exercise.defaultReps,
        restSeconds: exercise.restSeconds,
      });
    }
  }

  // Select 2-3 isolation exercises
  const isolationNames = template.isolation.slice(0, 3);
  for (const name of isolationNames) {
    const exercise = exerciseMap.get(name);
    if (exercise) {
      exercises.push({
        exerciseId: exercise.id,
        exercise,
        plannedSets: exercise.defaultSets,
        plannedReps: exercise.defaultReps,
        restSeconds: exercise.restSeconds,
      });
    }
  }

  // Check previous logs for weight suggestions
  for (const ex of exercises) {
    const lastLog = await prisma.workoutLog.findFirst({
      where: {
        exerciseId: ex.exerciseId,
        workoutPlan: { userId },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (lastLog && lastLog.weightUsed) {
      ex.suggestedWeight = lastLog.weightUsed;
    }
  }

  return {
    type: workoutType,
    exercises,
  };
}

export async function createOrGetWorkout(prisma, userId, date) {
  const workoutDate = new Date(date);
  workoutDate.setHours(0, 0, 0, 0);

  // Check if workout exists for this date
  let workout = await prisma.workoutPlan.findUnique({
    where: {
      userId_date: {
        userId,
        date: workoutDate,
      },
    },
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

  if (workout) {
    return workout;
  }

  // Generate new workout
  const workoutType = await determineWorkoutType(prisma, userId, workoutDate);
  const plan = await generateWorkoutPlan(prisma, userId, workoutDate, workoutType);

  if (workoutType === 'rest') {
    return {
      id: null,
      userId,
      date: workoutDate,
      type: 'rest',
      status: 'rest',
      exercises: [],
      logs: [],
    };
  }

  // Create workout plan with exercises
  workout = await prisma.workoutPlan.create({
    data: {
      userId,
      date: workoutDate,
      type: plan.type,
      status: 'pending',
      exercises: {
        create: plan.exercises.map((ex, index) => ({
          exerciseId: ex.exerciseId,
          plannedSets: ex.plannedSets,
          plannedReps: ex.plannedReps,
          restSeconds: ex.restSeconds,
          order: index + 1,
        })),
      },
    },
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

  // Add suggested weights to response
  for (const ex of workout.exercises) {
    const planEx = plan.exercises.find((p) => p.exerciseId === ex.exerciseId);
    if (planEx?.suggestedWeight) {
      ex.suggestedWeight = planEx.suggestedWeight;
    }
  }

  return workout;
}
