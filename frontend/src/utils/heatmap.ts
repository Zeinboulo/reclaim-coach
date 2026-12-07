import { AppState, DayActivityMetric, DietDay, MacroTargets, WorkoutLog } from '../types';
import { DIET_TARGETS } from '../data/diet';

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getMacroTotals(dietDay?: DietDay) {
  if (!dietDay) {
    return { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 };
  }
  return dietDay.meals.reduce(
    (acc, meal) => {
      if (!meal.eaten) return acc;
      return {
        calories: acc.calories + meal.calories,
        proteinG: acc.proteinG + meal.proteinG,
        carbsG: acc.carbsG + meal.carbsG,
        fatG: acc.fatG + meal.fatG
      };
    },
    { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 }
  );
}

export function computeDayMetric(
  dateStr: string,
  workoutsForDay: WorkoutLog[],
  dietDay: DietDay | undefined,
  customTargets?: MacroTargets
): DayActivityMetric {
  const workoutCompleted = workoutsForDay.length > 0;
  const totalSets = workoutsForDay.reduce((sum, w) => sum + w.totalSets, 0);
  const totalVolumeKg = workoutsForDay.reduce((sum, w) => sum + w.totalVolumeKg, 0);

  const totals = getMacroTotals(dietDay);
  const creatineTaken = Boolean(dietDay?.creatineTaken);
  const waterMl = dietDay?.waterMl ?? 0;
  const bodyweightKg = dietDay?.bodyweightKg ?? null;

  const mode = dietDay?.mode ?? 'regain';
  const target = customTargets ?? DIET_TARGETS[mode].targets;
  const proteinRatio = target.proteinG > 0 ? totals.proteinG / target.proteinG : 0;
  const calorieRatio = target.calories > 0 ? totals.calories / target.calories : 0;

  const highDiet = proteinRatio >= 0.85 && calorieRatio >= 0.8;
  const mediumDiet = proteinRatio >= 0.6 || calorieRatio >= 0.6;
  const anyActivity = totals.calories > 0 || creatineTaken || waterMl >= 1000 || bodyweightKg !== null;

  let level: 0 | 1 | 2 | 3 | 4 = 0;
  if (workoutCompleted && highDiet && creatineTaken) {
    level = 4;
  } else if (workoutCompleted && (mediumDiet || creatineTaken)) {
    level = 3;
  } else if (workoutCompleted || highDiet) {
    level = 2;
  } else if (anyActivity) {
    level = 1;
  }

  return {
    date: dateStr,
    level,
    workoutCompleted,
    workoutsCount: workoutsForDay.length,
    totalSets,
    totalVolumeKg: Math.round(totalVolumeKg),
    calories: Math.round(totals.calories),
    proteinG: Math.round(totals.proteinG),
    creatineTaken,
    waterMl,
    bodyweightKg
  };
}

export function buildYearHeatmap(state: AppState, daysCount = 364) {
  const workoutsByDate = new Map<string, WorkoutLog[]>();
  for (const w of state.workouts) {
    const arr = workoutsByDate.get(w.date) ?? [];
    arr.push(w);
    workoutsByDate.set(w.date, arr);
  }

  const today = new Date();
  today.setHours(12, 0, 0, 0);

  // Align start so columns represent Mon..Sun weeks neatly
  const endDay = new Date(today);
  const rawStart = new Date(today);
  rawStart.setDate(today.getDate() - (daysCount - 1));

  // Shift back to Monday (1)
  const dayOfWeek = rawStart.getDay(); // 0=Sun..6=Sat
  const offsetToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  rawStart.setDate(rawStart.getDate() - offsetToMonday);

  const days: DayActivityMetric[] = [];
  const cursor = new Date(rawStart);
  while (cursor <= endDay) {
    const y = cursor.getFullYear();
    const m = String(cursor.getMonth() + 1).padStart(2, '0');
    const d = String(cursor.getDate()).padStart(2, '0');
    const dateStr = `${y}-${m}-${d}`;
    days.push(
      computeDayMetric(
        dateStr,
        workoutsByDate.get(dateStr) ?? [],
        state.dietDays[dateStr],
        state.preferences.customTargets
      )
    );
    cursor.setDate(cursor.getDate() + 1);
  }

  let currentStreak = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].level > 0) {
      currentStreak++;
    } else if (i < days.length - 1) {
      break;
    }
  }

  let longestStreak = 0;
  let run = 0;
  for (const d of days) {
    if (d.level > 0) {
      run++;
      if (run > longestStreak) longestStreak = run;
    } else {
      run = 0;
    }
  }

  const last30 = days.slice(-30);
  const activeLast30 = last30.filter((d) => d.level >= 2).length;
  const consistency30dPct = Math.round((activeLast30 / Math.max(last30.length, 1)) * 100);

  // Latest logged bodyweight
  const bwEntries = Object.values(state.dietDays)
    .filter((d) => d.bodyweightKg !== null && d.bodyweightKg !== undefined)
    .sort((a, b) => b.date.localeCompare(a.date));

  return {
    days,
    stats: {
      currentStreak,
      longestStreak,
      totalWorkouts: state.workouts.length,
      consistency30dPct,
      latestBodyweightKg: bwEntries[0]?.bodyweightKg ?? 75
    }
  };
}
