import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const exercises = [
  // CHEST (Push)
  { name: 'Bench Press', muscleGroup: 'chest', category: 'compound', defaultSets: 4, defaultReps: '6-8', restSeconds: 120, instructions: 'Lie flat on bench, grip bar slightly wider than shoulders, lower to chest, press up.' },
  { name: 'Incline Bench Press', muscleGroup: 'chest', category: 'compound', defaultSets: 3, defaultReps: '8-10', restSeconds: 90, instructions: 'Set bench to 30-45 degrees, press bar from upper chest.' },
  { name: 'Decline Bench Press', muscleGroup: 'chest', category: 'compound', defaultSets: 3, defaultReps: '8-10', restSeconds: 90, instructions: 'Set bench to decline, press bar from lower chest.' },
  { name: 'Dumbbell Bench Press', muscleGroup: 'chest', category: 'compound', defaultSets: 3, defaultReps: '8-12', restSeconds: 90, instructions: 'Lie flat, press dumbbells from chest level.' },
  { name: 'Incline Dumbbell Press', muscleGroup: 'chest', category: 'compound', defaultSets: 3, defaultReps: '10-12', restSeconds: 90, instructions: 'Set bench to 30-45 degrees, press dumbbells.' },
  { name: 'Dumbbell Flyes', muscleGroup: 'chest', category: 'isolation', defaultSets: 3, defaultReps: '12-15', restSeconds: 60, instructions: 'Lie flat, arms extended, lower dumbbells in arc to sides.' },
  { name: 'Cable Crossover', muscleGroup: 'chest', category: 'isolation', defaultSets: 3, defaultReps: '12-15', restSeconds: 60, instructions: 'Stand between cables, bring handles together in front of chest.' },
  { name: 'Push-Ups', muscleGroup: 'chest', category: 'compound', defaultSets: 3, defaultReps: '15-20', restSeconds: 60, instructions: 'Hands shoulder-width, lower chest to ground, push up.' },
  { name: 'Chest Dips', muscleGroup: 'chest', category: 'compound', defaultSets: 3, defaultReps: '8-12', restSeconds: 90, instructions: 'Lean forward on dip bars, lower body, press up.' },

  // SHOULDERS (Push)
  { name: 'Overhead Press', muscleGroup: 'shoulders', category: 'compound', defaultSets: 4, defaultReps: '6-8', restSeconds: 120, instructions: 'Stand with bar at shoulders, press overhead.' },
  { name: 'Dumbbell Shoulder Press', muscleGroup: 'shoulders', category: 'compound', defaultSets: 3, defaultReps: '8-10', restSeconds: 90, instructions: 'Seated or standing, press dumbbells overhead.' },
  { name: 'Arnold Press', muscleGroup: 'shoulders', category: 'compound', defaultSets: 3, defaultReps: '10-12', restSeconds: 90, instructions: 'Start with palms facing you, rotate and press overhead.' },
  { name: 'Lateral Raises', muscleGroup: 'shoulders', category: 'isolation', defaultSets: 3, defaultReps: '12-15', restSeconds: 60, instructions: 'Raise dumbbells to sides until parallel to floor.' },
  { name: 'Front Raises', muscleGroup: 'shoulders', category: 'isolation', defaultSets: 3, defaultReps: '12-15', restSeconds: 60, instructions: 'Raise dumbbells in front to shoulder height.' },
  { name: 'Rear Delt Flyes', muscleGroup: 'shoulders', category: 'isolation', defaultSets: 3, defaultReps: '12-15', restSeconds: 60, instructions: 'Bent over, raise dumbbells to sides targeting rear delts.' },
  { name: 'Face Pulls', muscleGroup: 'shoulders', category: 'isolation', defaultSets: 3, defaultReps: '15-20', restSeconds: 60, instructions: 'Pull cable rope to face, squeeze rear delts.' },
  { name: 'Upright Rows', muscleGroup: 'shoulders', category: 'compound', defaultSets: 3, defaultReps: '10-12', restSeconds: 60, instructions: 'Pull bar up to chin, elbows high.' },

  // TRICEPS (Push)
  { name: 'Tricep Pushdowns', muscleGroup: 'arms', category: 'isolation', defaultSets: 3, defaultReps: '12-15', restSeconds: 60, instructions: 'Push cable down, keep elbows at sides.' },
  { name: 'Overhead Tricep Extension', muscleGroup: 'arms', category: 'isolation', defaultSets: 3, defaultReps: '10-12', restSeconds: 60, instructions: 'Hold dumbbell overhead, lower behind head, extend.' },
  { name: 'Skull Crushers', muscleGroup: 'arms', category: 'isolation', defaultSets: 3, defaultReps: '10-12', restSeconds: 60, instructions: 'Lying down, lower bar/dumbbells to forehead, extend.' },
  { name: 'Close-Grip Bench Press', muscleGroup: 'arms', category: 'compound', defaultSets: 3, defaultReps: '8-10', restSeconds: 90, instructions: 'Grip bar narrow, press focusing on triceps.' },
  { name: 'Tricep Dips', muscleGroup: 'arms', category: 'compound', defaultSets: 3, defaultReps: '10-15', restSeconds: 60, instructions: 'Use bench or dip bars, keep body upright.' },
  { name: 'Diamond Push-Ups', muscleGroup: 'arms', category: 'compound', defaultSets: 3, defaultReps: '12-15', restSeconds: 60, instructions: 'Hands together forming diamond, push up.' },

  // BACK (Pull)
  { name: 'Deadlift', muscleGroup: 'back', category: 'compound', defaultSets: 4, defaultReps: '5-6', restSeconds: 180, instructions: 'Hinge at hips, grip bar, drive through floor, stand.' },
  { name: 'Barbell Rows', muscleGroup: 'back', category: 'compound', defaultSets: 4, defaultReps: '6-8', restSeconds: 120, instructions: 'Bent over, pull bar to lower chest.' },
  { name: 'Pull-Ups', muscleGroup: 'back', category: 'compound', defaultSets: 3, defaultReps: '6-10', restSeconds: 90, instructions: 'Grip bar overhand, pull chin above bar.' },
  { name: 'Chin-Ups', muscleGroup: 'back', category: 'compound', defaultSets: 3, defaultReps: '6-10', restSeconds: 90, instructions: 'Grip bar underhand, pull chin above bar.' },
  { name: 'Lat Pulldowns', muscleGroup: 'back', category: 'compound', defaultSets: 3, defaultReps: '10-12', restSeconds: 90, instructions: 'Pull bar to upper chest, squeeze lats.' },
  { name: 'Seated Cable Rows', muscleGroup: 'back', category: 'compound', defaultSets: 3, defaultReps: '10-12', restSeconds: 90, instructions: 'Pull cable to stomach, squeeze shoulder blades.' },
  { name: 'Dumbbell Rows', muscleGroup: 'back', category: 'compound', defaultSets: 3, defaultReps: '8-10', restSeconds: 90, instructions: 'One arm at a time, pull dumbbell to hip.' },
  { name: 'T-Bar Rows', muscleGroup: 'back', category: 'compound', defaultSets: 3, defaultReps: '8-10', restSeconds: 90, instructions: 'Straddle bar, pull to chest.' },
  { name: 'Rack Pulls', muscleGroup: 'back', category: 'compound', defaultSets: 3, defaultReps: '6-8', restSeconds: 120, instructions: 'Deadlift from knee height in rack.' },
  { name: 'Straight-Arm Pulldowns', muscleGroup: 'back', category: 'isolation', defaultSets: 3, defaultReps: '12-15', restSeconds: 60, instructions: 'Keep arms straight, pull cable down.' },

  // BICEPS (Pull)
  { name: 'Barbell Curls', muscleGroup: 'arms', category: 'isolation', defaultSets: 3, defaultReps: '8-10', restSeconds: 60, instructions: 'Curl bar up, squeeze biceps at top.' },
  { name: 'Dumbbell Curls', muscleGroup: 'arms', category: 'isolation', defaultSets: 3, defaultReps: '10-12', restSeconds: 60, instructions: 'Curl dumbbells alternating or together.' },
  { name: 'Hammer Curls', muscleGroup: 'arms', category: 'isolation', defaultSets: 3, defaultReps: '10-12', restSeconds: 60, instructions: 'Neutral grip, curl dumbbells.' },
  { name: 'Preacher Curls', muscleGroup: 'arms', category: 'isolation', defaultSets: 3, defaultReps: '10-12', restSeconds: 60, instructions: 'Arms on preacher bench, curl bar/dumbbells.' },
  { name: 'Incline Dumbbell Curls', muscleGroup: 'arms', category: 'isolation', defaultSets: 3, defaultReps: '10-12', restSeconds: 60, instructions: 'Lie on incline bench, curl dumbbells.' },
  { name: 'Concentration Curls', muscleGroup: 'arms', category: 'isolation', defaultSets: 3, defaultReps: '12-15', restSeconds: 60, instructions: 'Elbow on inner thigh, curl dumbbell.' },
  { name: 'Cable Curls', muscleGroup: 'arms', category: 'isolation', defaultSets: 3, defaultReps: '12-15', restSeconds: 60, instructions: 'Curl cable handle, constant tension.' },

  // LEGS
  { name: 'Squats', muscleGroup: 'legs', category: 'compound', defaultSets: 4, defaultReps: '6-8', restSeconds: 180, instructions: 'Bar on back, squat down until thighs parallel, stand.' },
  { name: 'Front Squats', muscleGroup: 'legs', category: 'compound', defaultSets: 3, defaultReps: '8-10', restSeconds: 120, instructions: 'Bar on front delts, squat down, stand.' },
  { name: 'Leg Press', muscleGroup: 'legs', category: 'compound', defaultSets: 4, defaultReps: '10-12', restSeconds: 120, instructions: 'Push platform away, control return.' },
  { name: 'Romanian Deadlift', muscleGroup: 'legs', category: 'compound', defaultSets: 3, defaultReps: '8-10', restSeconds: 90, instructions: 'Slight knee bend, hinge at hips, lower bar.' },
  { name: 'Bulgarian Split Squats', muscleGroup: 'legs', category: 'compound', defaultSets: 3, defaultReps: '10-12', restSeconds: 90, instructions: 'Rear foot elevated, lunge down on front leg.' },
  { name: 'Lunges', muscleGroup: 'legs', category: 'compound', defaultSets: 3, defaultReps: '12-15', restSeconds: 90, instructions: 'Step forward, lower back knee, push back.' },
  { name: 'Walking Lunges', muscleGroup: 'legs', category: 'compound', defaultSets: 3, defaultReps: '20 steps', restSeconds: 90, instructions: 'Lunge forward, alternate legs while walking.' },
  { name: 'Leg Curls', muscleGroup: 'legs', category: 'isolation', defaultSets: 3, defaultReps: '12-15', restSeconds: 60, instructions: 'Curl weight toward glutes, squeeze hamstrings.' },
  { name: 'Leg Extensions', muscleGroup: 'legs', category: 'isolation', defaultSets: 3, defaultReps: '12-15', restSeconds: 60, instructions: 'Extend legs, squeeze quads at top.' },
  { name: 'Calf Raises', muscleGroup: 'legs', category: 'isolation', defaultSets: 4, defaultReps: '15-20', restSeconds: 60, instructions: 'Rise on toes, squeeze calves at top.' },
  { name: 'Hip Thrusts', muscleGroup: 'legs', category: 'compound', defaultSets: 3, defaultReps: '10-12', restSeconds: 90, instructions: 'Back on bench, drive hips up with barbell.' },
  { name: 'Goblet Squats', muscleGroup: 'legs', category: 'compound', defaultSets: 3, defaultReps: '12-15', restSeconds: 90, instructions: 'Hold dumbbell at chest, squat down.' },
  { name: 'Sumo Deadlift', muscleGroup: 'legs', category: 'compound', defaultSets: 3, defaultReps: '6-8', restSeconds: 120, instructions: 'Wide stance, grip inside legs, lift.' },

  // CORE
  { name: 'Plank', muscleGroup: 'core', category: 'isolation', defaultSets: 3, defaultReps: '30-60 sec', restSeconds: 60, instructions: 'Hold push-up position on forearms, keep body straight.' },
  { name: 'Dead Bug', muscleGroup: 'core', category: 'isolation', defaultSets: 3, defaultReps: '12-15', restSeconds: 60, instructions: 'Lying down, alternate extending opposite arm and leg.' },
  { name: 'Hanging Leg Raises', muscleGroup: 'core', category: 'compound', defaultSets: 3, defaultReps: '10-15', restSeconds: 60, instructions: 'Hang from bar, raise legs to parallel or higher.' },
  { name: 'Cable Crunches', muscleGroup: 'core', category: 'isolation', defaultSets: 3, defaultReps: '15-20', restSeconds: 60, instructions: 'Kneel at cable, crunch down toward floor.' },
  { name: 'Ab Wheel Rollouts', muscleGroup: 'core', category: 'compound', defaultSets: 3, defaultReps: '10-12', restSeconds: 60, instructions: 'Roll wheel out, keep core tight, roll back.' },
  { name: 'Russian Twists', muscleGroup: 'core', category: 'isolation', defaultSets: 3, defaultReps: '20-30', restSeconds: 60, instructions: 'Seated, lean back, rotate side to side with weight.' },
  { name: 'Mountain Climbers', muscleGroup: 'core', category: 'compound', defaultSets: 3, defaultReps: '30 sec', restSeconds: 60, instructions: 'Push-up position, alternate driving knees to chest.' },
  { name: 'Side Planks', muscleGroup: 'core', category: 'isolation', defaultSets: 3, defaultReps: '30 sec each', restSeconds: 60, instructions: 'On side, hold body straight on forearm.' },

  // CARDIO
  { name: 'Treadmill Run', muscleGroup: 'cardio', category: 'cardio', defaultSets: 1, defaultReps: '20-30 min', restSeconds: 0, instructions: 'Steady state or interval running.' },
  { name: 'Stationary Bike', muscleGroup: 'cardio', category: 'cardio', defaultSets: 1, defaultReps: '20-30 min', restSeconds: 0, instructions: 'Moderate intensity cycling.' },
  { name: 'Rowing Machine', muscleGroup: 'cardio', category: 'cardio', defaultSets: 1, defaultReps: '15-20 min', restSeconds: 0, instructions: 'Full body rowing motion.' },
  { name: 'Stair Climber', muscleGroup: 'cardio', category: 'cardio', defaultSets: 1, defaultReps: '15-20 min', restSeconds: 0, instructions: 'Continuous stair climbing.' },
  { name: 'Jump Rope', muscleGroup: 'cardio', category: 'cardio', defaultSets: 3, defaultReps: '3 min', restSeconds: 60, instructions: 'Continuous jumping, stay on balls of feet.' },
];

async function main() {
  console.log('Seeding database...');

  // Create default user
  const user = await prisma.user.upsert({
    where: { id: 1 },
    update: {},
    create: {
      name: 'Mustafa',
      targetCalories: 2000,
      targetProtein: 150,
      targetCarbs: 200,
      targetFat: 65,
      workoutSplit: 'push_pull_legs',
      weightUnit: 'lbs',
    },
  });
  console.log(`Created user: ${user.name}`);

  // Create exercises
  for (const exercise of exercises) {
    await prisma.exercise.upsert({
      where: { id: exercises.indexOf(exercise) + 1 },
      update: exercise,
      create: exercise,
    });
  }
  console.log(`Created ${exercises.length} exercises`);

  console.log('Seeding complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
