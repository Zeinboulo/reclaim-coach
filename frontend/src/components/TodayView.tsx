import { useMemo } from 'react';
import { ArrowRight, CheckCircle2, Flame, Heart, Snowflake } from 'lucide-react';
import { DIET_TARGETS } from '../data/diet';
import { getMarwaDayForCurrentWeekday } from '../data/marwaProgram';
import { getDayForCurrentWeekday, WORKOUT_DAYS } from '../data/program';
import { AppState, ThemeMode, WorkoutDayId } from '../types';
import { buildYearHeatmap, getMacroTotals, getTodayIso } from '../utils/heatmap';
import { getWorkoutOwner } from '../utils/storage';

interface TodayViewProps {
  state: AppState;
  theme: ThemeMode;
  onStartDay: (dayId: WorkoutDayId) => void;
  onStartMarwaDay: (dayId: WorkoutDayId) => void;
  onGoToTab: (tab: 'today' | 'workout' | 'marwa' | 'diet' | 'history' | 'science') => void;
}

export function TodayView({ state, theme, onStartDay, onStartMarwaDay, onGoToTab }: TodayViewProps) {
  const todayIso = getTodayIso();
  const todayDayId = getDayForCurrentWeekday();
  const todayPlan = useMemo(
    () => WORKOUT_DAYS.find((d) => d.id === todayDayId) ?? WORKOUT_DAYS[0],
    [todayDayId]
  );

  const { days, stats } = useMemo(() => buildYearHeatmap(state, 84), [state]);
  const todayDiet = state.dietDays[todayIso];
  const macros = getMacroTotals(todayDiet);
  const targets = state.preferences.customTargets ?? DIET_TARGETS[todayDiet?.mode ?? state.preferences.dietMode].targets;
  const todayWorkouts = state.workouts.filter((w) => w.date === todayIso && getWorkoutOwner(w) === 'zein');
  const todayDone = todayWorkouts.length > 0;

  // Check which split days were completed in the last 7 days
  const weekStart = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 6);
    return d.toISOString().slice(0, 10);
  }, []);

  const doneThisWeek = useMemo(() => {
    const set = new Set<WorkoutDayId>();
    for (const w of state.workouts) {
      if (w.date >= weekStart && getWorkoutOwner(w) === 'zein') set.add(w.dayId);
    }
    return set;
  }, [state.workouts, weekStart]);

  const coupleSummary = useMemo(() => {
    const zeinAll = state.workouts.filter((w) => getWorkoutOwner(w) === 'zein');
    const marwaAll = state.workouts.filter((w) => getWorkoutOwner(w) === 'marwa');
    return {
      zeinWeek: zeinAll.filter((w) => w.date >= weekStart).length,
      marwaWeek: marwaAll.filter((w) => w.date >= weekStart).length,
      zeinLatest: zeinAll[0] || null,
      marwaLatest: marwaAll[0] || null
    };
  }, [state.workouts, weekStart]);

  const waterL = ((todayDiet?.waterMl ?? 0) / 1000).toFixed(1);

  return (
    <section>
      <div className="hero-banner">
        <div>
          <div className="hero-kicker">
            {theme === 'love' ? <Heart size={13} /> : theme === 'winter' ? <Snowflake size={13} /> : <Flame size={13} />}
            <span>
              {todayPlan.weekdayLabel} — Day {todayPlan.dayNumber} of 7
            </span>
          </div>
          <h1 className="hero-title">{todayPlan.title}</h1>
          <p className="hero-desc">
            {todayPlan.subtitle}.{' '}
            {todayPlan.isRecoveryDay
              ? 'Active recovery day keeps soreness low and protein synthesis high for your next lifting session.'
              : `Estimated ${todayPlan.estimatedMinutes} min · ${todayPlan.exercises.length} movements · 178 cm / 75 kg Muscle Memory Comeback.`}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-primary" onClick={() => onStartDay(todayPlan.id)}>
            <span>{todayDone ? `Review Day ${todayPlan.dayNumber}` : `Start Day ${todayPlan.dayNumber}`}</span>
            <ArrowRight size={15} />
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => onGoToTab('diet')}>
            <span>Log meals</span>
          </button>
        </div>
      </div>

      <div className="today-metrics">
        <button type="button" className="metric-tile" onClick={() => onStartDay(todayPlan.id)}>
          <div className="metric-tile-label">Today's session</div>
          <div className="metric-tile-val tabular">{todayDone ? 'Completed' : `Day ${todayPlan.dayNumber}`}</div>
          <div className="metric-tile-sub">
            {todayDone
              ? `${todayWorkouts[0].totalSets} sets logged`
              : todayPlan.isRecoveryDay
                ? 'Mobility & steps'
                : `${todayPlan.exercises.reduce((s, e) => s + e.targetSets, 0)} target sets`}
          </div>
        </button>

        <button type="button" className="metric-tile" onClick={() => onGoToTab('diet')}>
          <div className="metric-tile-label">Protein target</div>
          <div className="metric-tile-val tabular">
            {macros.proteinG} / {targets.proteinG}g
          </div>
          <div className="metric-tile-sub">
            {Math.max(0, targets.proteinG - macros.proteinG)}g remaining today
          </div>
        </button>

        <button type="button" className="metric-tile" onClick={() => onGoToTab('diet')}>
          <div className="metric-tile-label">Calories</div>
          <div className="metric-tile-val tabular">
            {macros.calories} / {targets.calories}
          </div>
          <div className="metric-tile-sub">
            {todayDiet?.creatineTaken ? 'Creatine checked' : 'Creatine pending'} · {waterL}L water
          </div>
        </button>

        <button type="button" className="metric-tile" onClick={() => onGoToTab('history')}>
          <div className="metric-tile-label">Consistency streak</div>
          <div className="metric-tile-val tabular">{stats.currentStreak} days</div>
          <div className="metric-tile-sub">
            {stats.totalWorkouts} sessions · {stats.latestBodyweightKg} kg BW
          </div>
        </button>
      </div>

      <div className="panel panel-pad" style={{ marginBottom: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
          <div>
            <h2 style={{ fontSize: 18 }}>Zein &amp; Marwa · Weekly Partner Check-In</h2>
            <div style={{ fontSize: 13, color: 'var(--muted)' }}>
              Both of your logged workouts sync together so you can encourage each other and track consistency.
            </div>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => onGoToTab('history')}>
            Shared history
          </button>
        </div>

        <div className="couple-strip" style={{ marginBottom: 0 }}>
          <div className="couple-card">
            <div className="couple-card-head">
              <span className="partner-pill zein">Zein · Home</span>
              <span className="tabular" style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 600 }}>
                {coupleSummary.zeinWeek} logged this week
              </span>
            </div>
            <div style={{ fontSize: 13.5, fontWeight: 700, marginTop: 6 }}>
              {coupleSummary.zeinLatest
                ? `${coupleSummary.zeinLatest.dayTitle} (${coupleSummary.zeinLatest.date})`
                : 'No workout logged yet'}
            </div>
            <div style={{ marginTop: 10 }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => onStartDay(todayDayId)}>
                Open Zein&apos;s Workout
              </button>
            </div>
          </div>

          <div className="couple-card">
            <div className="couple-card-head">
              <span className="partner-pill marwa">
                <Heart size={11} />
                <span>Marwa · Gym</span>
              </span>
              <span className="tabular" style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 600 }}>
                {coupleSummary.marwaWeek} logged this week
              </span>
            </div>
            <div style={{ fontSize: 13.5, fontWeight: 700, marginTop: 6 }}>
              {coupleSummary.marwaLatest
                ? `${coupleSummary.marwaLatest.dayTitle.replace(/^Marwa ·\s*/, '')} (${coupleSummary.marwaLatest.date})`
                : 'Ready for Day 1 at the gym'}
            </div>
            <div style={{ marginTop: 10 }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onStartMarwaDay(getMarwaDayForCurrentWeekday())}
              >
                Open Marwa&apos;s Tab
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="panel panel-pad" style={{ marginBottom: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
          <div>
            <h2 style={{ fontSize: 18 }}>Full 7-Day Weekly Split (Day 1 – Day 7)</h2>
            <div style={{ fontSize: 13, color: 'var(--muted)' }}>
              4 lifting days + 2 active recovery & mobility days + 1 full rest & weigh-in day. Click any day to open it.
            </div>
          </div>
        </div>

        <div className="week-strip" style={{ marginBottom: 0 }}>
          {WORKOUT_DAYS.map((day) => {
            const isToday = day.id === todayDayId;
            const isDone = doneThisWeek.has(day.id);
            return (
              <button
                key={day.id}
                type="button"
                className={`day-card ${day.isRecoveryDay ? 'is-recovery' : ''} ${isToday ? 'active' : ''}`}
                onClick={() => onStartDay(day.id)}
              >
                <div className="day-card-top">
                  <span className="day-num tabular">
                    D{day.dayNumber} · {day.weekdayLabel}
                  </span>
                  {isDone ? (
                    <span className="day-card-badge done">
                      <CheckCircle2 size={10} style={{ verticalAlign: 'middle', marginRight: 2 }} />
                      Done
                    </span>
                  ) : isToday ? (
                    <span className="day-card-badge">Today</span>
                  ) : null}
                </div>
                <div className="day-card-title">{day.shortTitle}</div>
                <div className="day-card-sub">{day.subtitle}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="panel panel-pad">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h2 style={{ fontSize: 17 }}>12-Week Momentum Heatmap</h2>
            <div style={{ fontSize: 13, color: 'var(--muted)' }}>
              Every logged workout, recovery check-in, and high-protein day builds your streak.
            </div>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => onGoToTab('history')}>
            Open full 52-week ledger
          </button>
        </div>

        <div className="heatmap-wrap">
          <div className="heatmap-grid" role="img" aria-label="12-week productivity heatmap">
            {days.map((d) => (
              <span
                key={d.date}
                className={`heat-cell heat-${d.level}`}
                title={`${d.date}: ${d.workoutsCount} sessions, ${d.calories} kcal, ${d.proteinG}g protein`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
