export type WorkoutDayId =
  | 'upper-a'
  | 'lower-a'
  | 'recovery-1'
  | 'upper-b'
  | 'lower-b'
  | 'recovery-2'
  | 'rest-sun';

export type DietMode = 'regain' | 'recomp';

export type ThemeMode = 'love' | 'winter' | 'obsidian' | 'daylight';

export type AthleteOwner = 'zein' | 'marwa';

export interface ExerciseDefinition {
  id: string;
  name: string;
  muscleGroup: string;
  targetSets: number;
  repRange: string;
  rirTarget: string;
  restSeconds: number;
  defaultLoadKg: number;
  loadLabel: string;
  equipmentSetup: string;
  progressionRule: string;
  videoUrl: string;
  videoCoach: string;
  requiresPullUpBar?: boolean;
  noBarAlternative?: {
    name: string;
    equipmentSetup: string;
    videoUrl: string;
    videoCoach: string;
  };
}

export interface RecoveryTask {
  id: string;
  title: string;
  detail: string;
}

export interface WorkoutDayDefinition {
  id: WorkoutDayId;
  dayNumber: number;
  weekdayLabel: string;
  shortTitle: string;
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  isRecoveryDay?: boolean;
  recoveryChecklist?: RecoveryTask[];
  exercises: ExerciseDefinition[];
}

export interface SetLog {
  setNumber: number;
  loadKg: number;
  reps: number;
  completed: boolean;
}

export interface ExerciseLog {
  exerciseId: string;
  name: string;
  sets: SetLog[];
}

export interface WorkoutLog {
  id: string;
  date: string; // YYYY-MM-DD
  dayId: WorkoutDayId;
  dayTitle: string;
  durationSeconds: number;
  totalSets: number;
  totalReps: number;
  totalVolumeKg: number;
  notes?: string;
  exercises: ExerciseLog[];
  createdAt: string;
}

export interface MealEntry {
  id: string;
  name: string;
  details?: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  eaten: boolean;
}

export interface DietDay {
  date: string;
  mode: DietMode;
  meals: MealEntry[];
  waterMl: number;
  creatineTaken: boolean;
  bodyweightKg: number | null;
}

export interface MacroTargets {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

export interface UserPreferences {
  hasPullUpBar: boolean;
  dietMode: DietMode;
  soundEnabled: boolean;
  theme?: ThemeMode;
  customTargets?: MacroTargets;
}

export interface SyncConfig {
  mode: 'local' | 'gist' | 'backend';
  gistToken?: string;
  gistId?: string;
  backendUrl?: string;
  backendKey?: string;
  lastSyncedAt?: string;
}

export interface AppState {
  version: number;
  updatedAt: string;
  preferences: UserPreferences;
  workouts: WorkoutLog[];
  dietDays: Record<string, DietDay>;
}

export interface DayActivityMetric {
  date: string;
  level: 0 | 1 | 2 | 3 | 4;
  workoutCompleted: boolean;
  workoutsCount: number;
  totalSets: number;
  totalVolumeKg: number;
  calories: number;
  proteinG: number;
  creatineTaken: boolean;
  waterMl: number;
  bodyweightKg: number | null;
}
