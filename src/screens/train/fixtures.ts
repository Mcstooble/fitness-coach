import type { DraftSession, WorkoutSet } from './types'

function workingSets(weightKg: number, reps: number, count: number): WorkoutSet[] {
  return Array.from({ length: count }, (_, i) => ({
    setNumber: i + 1,
    isWarmup: false,
    prescribedWeightKg: weightKg,
    prescribedReps: reps,
    actualWeightKg: weightKg,
    actualReps: reps,
    status: 'pending',
    difficulty: null,
  }))
}

// Standalone static fixture used before generate-workout is wired up (build step 6).
// Mirrors the shape generate_workout will return so swapping it later is a data-source
// change, not a UI rewrite.
export function buildFixtureSession(sessionType: DraftSession['sessionType']): DraftSession {
  if (sessionType === 'upper') {
    return {
      sessionType: 'upper',
      estimatedDurationMin: 50,
      coachingNote:
        'Chest and shoulders lead today, with pulling work for balance. Last bench session you hit 27.5kg per dumbbell for two sets of ~9 — aiming for the same load with cleaner reps.',
      exercises: [
        {
          id: 'bench',
          name: 'Flat Dumbbell Bench Press',
          weightType: 'per_dumbbell',
          supersetGroup: null,
          previousBest: '27.5kg × 9',
          restSeconds: 90,
          sets: workingSets(27.5, 9, 3),
        },
        {
          id: 'row',
          name: 'Single-Arm Dumbbell Row',
          weightType: 'per_dumbbell',
          supersetGroup: 1,
          previousBest: null,
          restSeconds: 60,
          sets: workingSets(22.5, 10, 3),
        },
        {
          id: 'lateral',
          name: 'Lateral Raise',
          weightType: 'per_dumbbell',
          supersetGroup: 1,
          previousBest: '10kg × 12',
          restSeconds: 60,
          sets: workingSets(10, 12, 3),
        },
      ],
    }
  }

  if (sessionType === 'lower') {
    return {
      sessionType: 'lower',
      estimatedDurationMin: 55,
      coachingNote:
        'Building on your last squat and deadlift sets, with hip flexor rehab worked in between strength blocks.',
      exercises: [
        {
          id: 'squat',
          name: 'Back Squat',
          weightType: 'total_barbell',
          supersetGroup: null,
          previousBest: '70kg × 8',
          restSeconds: 120,
          sets: workingSets(70, 8, 3),
        },
        {
          id: 'iliopsoas',
          name: 'Iliopsoas Leg Lift',
          weightType: 'none',
          supersetGroup: null,
          previousBest: null,
          restSeconds: 30,
          sets: workingSets(0, 12, 2),
        },
        {
          id: 'deadlift',
          name: 'Deadlift',
          weightType: 'total_barbell',
          supersetGroup: null,
          previousBest: '70kg × 10',
          restSeconds: 150,
          sets: workingSets(70, 8, 3),
        },
      ],
    }
  }

  return {
    sessionType: 'cardio',
    estimatedDurationMin: 30,
    coachingNote: 'Standard bike–row–bike structure with hip flexor conditioning between sections.',
    exercises: [
      {
        id: 'bike-1',
        name: 'Stationary Bike',
        weightType: 'none',
        supersetGroup: null,
        previousBest: null,
        restSeconds: 0,
        sets: workingSets(0, 1, 1),
      },
      {
        id: 'row-1',
        name: 'Rowing Machine',
        weightType: 'none',
        supersetGroup: null,
        previousBest: null,
        restSeconds: 0,
        sets: workingSets(0, 1, 1),
      },
      {
        id: 'bike-2',
        name: 'Stationary Bike',
        weightType: 'none',
        supersetGroup: null,
        previousBest: null,
        restSeconds: 0,
        sets: workingSets(0, 1, 1),
      },
    ],
  }
}
