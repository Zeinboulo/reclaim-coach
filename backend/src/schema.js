import { z } from 'zod';

export const SetLogSchema = z.object({
  setNumber: z.number().int().min(1).max(30),
  loadKg: z.number().min(0).max(500),
  reps: z.number().int().min(0).max(300),
  completed: z.boolean()
});

export const ExerciseLogSchema = z.object({
  exerciseId: z.string().min(1).max(120),
  name: z.string().min(1).max(160),
  sets: z.array(SetLogSchema).max(30)
});

export const WorkoutLogSchema = z.object({
  id: z.string().min(1).max(120),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  dayId: z.enum(['upper-a', 'lower-a', 'recovery-1', 'upper-b', 'lower-b', 'recovery-2', 'rest-sun']),
  dayTitle: z.string().min(1).max(120),
  durationSeconds: z.number().int().min(0).max(86400),
  totalSets: z.number().int().min(0).max(300),
  totalReps: z.number().int().min(0).max(5000),
  totalVolumeKg: z.number().min(0).max(500000),
  notes: z.string().max(2000).optional().default(''),
  exercises: z.array(ExerciseLogSchema).max(40),
  createdAt: z.string().optional()
});

export const MealEntrySchema = z.object({
  id: z.string().min(1).max(120),
  name: z.string().min(1).max(160),
  calories: z.number().min(0).max(10000),
  proteinG: z.number().min(0).max(1000),
  carbsG: z.number().min(0).max(2000),
  fatG: z.number().min(0).max(1000),
  eaten: z.boolean()
});

export const DietDaySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  mode: z.enum(['regain', 'recomp']).default('regain'),
  meals: z.array(MealEntrySchema).max(50),
  waterMl: z.number().int().min(0).max(15000).default(0),
  creatineTaken: z.boolean().default(false),
  bodyweightKg: z.number().min(30).max(300).nullable().optional().default(null)
});

export const PreferencesSchema = z.object({
  hasPullUpBar: z.boolean().default(true),
  dietMode: z.enum(['regain', 'recomp']).default('regain'),
  soundEnabled: z.boolean().default(true),
  theme: z.enum(['love', 'winter', 'obsidian', 'daylight', 'christmas', 'classic']).optional(),
  customTargets: z.object({
    calories: z.number().int().min(1000).max(8000),
    proteinG: z.number().int().min(40).max(500),
    carbsG: z.number().int().min(20).max(1200),
    fatG: z.number().int().min(15).max(400)
  }).optional()
});

export const FullStateSchema = z.object({
  version: z.number().int().min(1).default(1),
  updatedAt: z.string().min(1),
  preferences: PreferencesSchema,
  workouts: z.array(WorkoutLogSchema).max(5000),
  dietDays: z.record(z.string().regex(/^\d{4}-\d{2}-\d{2}$/), DietDaySchema)
});
