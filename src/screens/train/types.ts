export type WeightType = 'per_dumbbell' | 'total_barbell' | 'bodyweight' | 'machine_stack' | 'none'
export type Difficulty = 'easy' | 'comfortable' | 'hard' | 'maximum'
export type SetStatus = 'pending' | 'completed' | 'skipped'

export interface WorkoutSet {
  setNumber: number
  isWarmup: boolean
  prescribedWeightKg: number | null
  prescribedReps: number | null
  actualWeightKg: number | null
  actualReps: number | null
  status: SetStatus
  difficulty: Difficulty | null
}

export interface WorkoutExercise {
  id: string
  name: string
  weightType: WeightType
  supersetGroup: number | null
  previousBest: string | null
  restSeconds: number
  sets: WorkoutSet[]
}

export interface SessionCheckin {
  energy: number
  soreness: number
  hipDiscomfort: number
  availableMinutes: number
  equipmentNotes: string
}

export interface DraftSession {
  sessionType: 'upper' | 'lower' | 'cardio' | 'custom'
  estimatedDurationMin: number
  coachingNote: string
  exercises: WorkoutExercise[]
}
