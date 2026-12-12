import { createClient } from '@supabase/supabase-js';
import { AppState, DietDay, DietMode, ExerciseLog, MealEntry, ThemeMode, UserPreferences, WorkoutDayId, WorkoutLog } from '../types';
import { createInitialState, normalizeTheme, toCloudTheme } from '../utils/storage';

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://ghivdknizrtdcykeuqkd.supabase.co';
const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_7maCt8H-M029p9igvvXs0Q_qjlx4IQ5';

export function getRedirectUrl(): string {
  if (typeof window === 'undefined') return 'https://zeinboulo.github.io/reclaim-coach/';
  return `${window.location.origin}${window.location.pathname}`;
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
});

interface ProfileRow {
  user_id: string;
  has_pull_up_bar: boolean;
  diet_mode: DietMode;
  sound_enabled: boolean;
  theme?: ThemeMode;
  custom_targets: UserPreferences['customTargets'] | null;
  updated_at: string;
}

interface WorkoutRow {
  user_id: string;
  id: string;
  workout_date: string;
  day_id: WorkoutDayId;
  day_title: string;
  duration_seconds: number;
  total_sets: number;
  total_reps: number;
  total_volume_kg: number | string;
  notes: string;
  exercises: ExerciseLog[];
  created_at: string;
}

interface DietDayRow {
  user_id: string;
  diet_date: string;
  mode: DietMode;
  meals: MealEntry[];
  water_ml: number;
  creatine_taken: boolean;
  bodyweight_kg: number | string | null;
  updated_at: string;
}

export async function fetchCloudState(userId: string): Promise<AppState> {
  const [profileRes, workoutsRes, dietRes] = await Promise.all([
    supabase.from('user_profiles').select('*').eq('user_id', userId).maybeSingle(),
    supabase
      .from('workouts')
      .select('*')
      .eq('user_id', userId)
      .order('workout_date', { ascending: false })
      .order('created_at', { ascending: false }),
    supabase
      .from('diet_days')
      .select('*')
      .eq('user_id', userId)
      .order('diet_date', { ascending: false })
  ]);

  if (profileRes.error) throw profileRes.error;
  if (workoutsRes.error) throw workoutsRes.error;
  if (dietRes.error) throw dietRes.error;

  const base = createInitialState();
  const profile = profileRes.data as ProfileRow | null;
  const workouts = ((workoutsRes.data || []) as WorkoutRow[]).map((row) => ({
    id: row.id,
    date: row.workout_date,
    dayId: row.day_id,
    dayTitle: row.day_title,
    durationSeconds: row.duration_seconds,
    totalSets: row.total_sets,
    totalReps: row.total_reps,
    totalVolumeKg: Number(row.total_volume_kg),
    notes: row.notes || '',
    exercises: Array.isArray(row.exercises) ? row.exercises : [],
    createdAt: row.created_at
  }));

  const dietDays: Record<string, DietDay> = {};
  let latestUpdated = profile?.updated_at || base.updatedAt;

  for (const row of (dietRes.data || []) as DietDayRow[]) {
    dietDays[row.diet_date] = {
      date: row.diet_date,
      mode: row.mode,
      meals: Array.isArray(row.meals) ? row.meals : [],
      waterMl: row.water_ml,
      creatineTaken: row.creatine_taken,
      bodyweightKg: row.bodyweight_kg === null ? null : Number(row.bodyweight_kg)
    };
    if (row.updated_at > latestUpdated) latestUpdated = row.updated_at;
  }

  for (const w of workouts) {
    if (w.createdAt > latestUpdated) latestUpdated = w.createdAt;
  }

  return {
    version: 1,
    updatedAt: latestUpdated,
    preferences: profile
      ? {
          hasPullUpBar: profile.has_pull_up_bar,
          dietMode: profile.diet_mode,
          soundEnabled: profile.sound_enabled,
          theme: normalizeTheme(profile.theme),
          ...(profile.custom_targets ? { customTargets: profile.custom_targets } : {})
        }
      : base.preferences,
    workouts,
    dietDays
  };
}

export async function upsertProfile(userId: string, prefs: UserPreferences): Promise<void> {
  const { error } = await supabase.from('user_profiles').upsert(
    {
      user_id: userId,
      has_pull_up_bar: prefs.hasPullUpBar,
      diet_mode: prefs.dietMode,
      sound_enabled: prefs.soundEnabled,
      theme: toCloudTheme(prefs.theme),
      custom_targets: prefs.customTargets ?? null,
      updated_at: new Date().toISOString()
    },
    { onConflict: 'user_id' }
  );
  if (error) throw error;
}

export async function upsertWorkout(userId: string, workout: WorkoutLog): Promise<void> {
  const { error } = await supabase.from('workouts').upsert(
    {
      user_id: userId,
      id: workout.id,
      workout_date: workout.date,
      day_id: workout.dayId,
      day_title: workout.dayTitle,
      duration_seconds: workout.durationSeconds,
      total_sets: workout.totalSets,
      total_reps: workout.totalReps,
      total_volume_kg: workout.totalVolumeKg,
      notes: workout.notes ?? '',
      exercises: workout.exercises,
      created_at: workout.createdAt || new Date().toISOString()
    },
    { onConflict: 'user_id,id' }
  );
  if (error) throw error;
}

export async function deleteCloudWorkout(userId: string, workoutId: string): Promise<void> {
  const { error } = await supabase
    .from('workouts')
    .delete()
    .eq('user_id', userId)
    .eq('id', workoutId);
  if (error) throw error;
}

export async function upsertDietDay(userId: string, dietDay: DietDay): Promise<void> {
  const { error } = await supabase.from('diet_days').upsert(
    {
      user_id: userId,
      diet_date: dietDay.date,
      mode: dietDay.mode,
      meals: dietDay.meals,
      water_ml: dietDay.waterMl,
      creatine_taken: dietDay.creatineTaken,
      bodyweight_kg: dietDay.bodyweightKg,
      updated_at: new Date().toISOString()
    },
    { onConflict: 'user_id,diet_date' }
  );
  if (error) throw error;
}

export async function syncMergedStateToCloud(userId: string, state: AppState): Promise<void> {
  await upsertProfile(userId, state.preferences);

  if (state.workouts.length > 0) {
    const workoutRows = state.workouts.map((w) => ({
      user_id: userId,
      id: w.id,
      workout_date: w.date,
      day_id: w.dayId,
      day_title: w.dayTitle,
      duration_seconds: w.durationSeconds,
      total_sets: w.totalSets,
      total_reps: w.totalReps,
      total_volume_kg: w.totalVolumeKg,
      notes: w.notes ?? '',
      exercises: w.exercises,
      created_at: w.createdAt || new Date().toISOString()
    }));
    const { error: wErr } = await supabase
      .from('workouts')
      .upsert(workoutRows, { onConflict: 'user_id,id' });
    if (wErr) throw wErr;
  }

  const dietEntries = Object.values(state.dietDays);
  if (dietEntries.length > 0) {
    const dietRows = dietEntries.map((d) => ({
      user_id: userId,
      diet_date: d.date,
      mode: d.mode,
      meals: d.meals,
      water_ml: d.waterMl,
      creatine_taken: d.creatineTaken,
      bodyweight_kg: d.bodyweightKg,
      updated_at: new Date().toISOString()
    }));
    const { error: dErr } = await supabase
      .from('diet_days')
      .upsert(dietRows, { onConflict: 'user_id,diet_date' });
    if (dErr) throw dErr;
  }
}
