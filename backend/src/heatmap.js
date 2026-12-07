const TARGETS = {
  regain: { calories: 2900, proteinG: 150 },
  recomp: { calories: 2700, proteinG: 155 }
};

export function formatIsoDate(date) {
  return date.toISOString().slice(0, 10);
}

export function computeDayMetrics(dateStr, workoutsForDay, dietDay, customTargets) {
  const workoutCompleted = workoutsForDay.length > 0;
  const totalSets = workoutsForDay.reduce((acc, w) => acc + (w.totalSets || 0), 0);
  const totalVolumeKg = workoutsForDay.reduce((acc, w) => acc + (w.totalVolumeKg || 0), 0);

  let calories = 0;
  let proteinG = 0;
  let creatineTaken = false;
  let waterMl = 0;
  let bodyweightKg = null;

  if (dietDay) {
    for (const meal of dietDay.meals || []) {
      if (meal.eaten) {
        calories += meal.calories || 0;
        proteinG += meal.proteinG || 0;
      }
    }
    creatineTaken = Boolean(dietDay.creatineTaken);
    waterMl = dietDay.waterMl || 0;
    bodyweightKg = dietDay.bodyweightKg ?? null;
  }

  const mode = dietDay?.mode || 'regain';
  const target = customTargets || TARGETS[mode] || TARGETS.regain;
  const proteinRatio = target.proteinG > 0 ? proteinG / target.proteinG : 0;
  const calorieRatio = target.calories > 0 ? calories / target.calories : 0;
  const highDiet = proteinRatio >= 0.85 && calorieRatio >= 0.8;
  const mediumDiet = proteinRatio >= 0.65 || calorieRatio >= 0.65;
  const anyDiet = calories > 0 || creatineTaken || waterMl >= 1000 || bodyweightKg !== null;

  let level = 0;
  if (workoutCompleted && highDiet && creatineTaken) {
    level = 4;
  } else if (workoutCompleted && (mediumDiet || creatineTaken)) {
    level = 3;
  } else if (workoutCompleted || highDiet) {
    level = 2;
  } else if (anyDiet) {
    level = 1;
  }

  return {
    date: dateStr,
    level,
    workoutCompleted,
    workoutsCount: workoutsForDay.length,
    totalSets,
    totalVolumeKg: Math.round(totalVolumeKg),
    calories: Math.round(calories),
    proteinG: Math.round(proteinG),
    creatineTaken,
    waterMl,
    bodyweightKg
  };
}

export function buildHeatmapSummary(state, endDate = new Date(), daysCount = 365) {
  const workoutsByDate = new Map();
  for (const w of state.workouts || []) {
    const arr = workoutsByDate.get(w.date) || [];
    arr.push(w);
    workoutsByDate.set(w.date, arr);
  }

  const days = [];
  const endUtc = new Date(Date.UTC(endDate.getUTCFullYear(), endDate.getUTCMonth(), endDate.getUTCDate()));

  for (let i = daysCount - 1; i >= 0; i--) {
    const d = new Date(endUtc);
    d.setUTCDate(endUtc.getUTCDate() - i);
    const dateStr = formatIsoDate(d);
    const metrics = computeDayMetrics(
      dateStr,
      workoutsByDate.get(dateStr) || [],
      state.dietDays?.[dateStr],
      state.preferences?.customTargets
    );
    days.push(metrics);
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
  let running = 0;
  for (const day of days) {
    if (day.level > 0) {
      running++;
      if (running > longestStreak) longestStreak = running;
    } else {
      running = 0;
    }
  }

  const last30 = days.slice(-30);
  const activeLast30 = last30.filter((d) => d.level >= 2).length;

  return {
    days,
    stats: {
      currentStreak,
      longestStreak,
      totalWorkouts: (state.workouts || []).length,
      consistency30dPct: Math.round((activeLast30 / 30) * 100)
    }
  };
}
