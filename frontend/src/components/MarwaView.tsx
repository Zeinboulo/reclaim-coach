import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  Heart,
  Plus,
  RefreshCw,
  Sparkles,
  Timer,
  Trash2
} from 'lucide-react';
import {
  MARWA_COACH_PRINCIPLES,
  MARWA_SCIENCE_CITATIONS,
  MARWA_WORKOUT_DAYS
} from '../data/marwaProgram';
import { ExerciseLog, SetLog, WorkoutDayId, WorkoutLog } from '../types';
import { getTodayIso } from '../utils/heatmap';
import { getWorkoutOwner } from '../utils/storage';
import { formatTime } from './RestTimer';

interface MarwaViewProps {
  selectedDayId: WorkoutDayId;
  onSelectDay: (dayId: WorkoutDayId) => void;
  workouts: WorkoutLog[];
  onSaveWorkout: (log: WorkoutLog) => void;
  onStartRest: (seconds: number, exerciseName: string) => void;
  onGoToHistory: () => void;
  onRefreshSync: () => Promise<void>;
  isSignedIn: boolean;
  syncing: boolean;
}

export function MarwaView({
  selectedDayId,
  onSelectDay,
  workouts,
  onSaveWorkout,
  onStartRest,
  onGoToHistory,
  onRefreshSync,
  isSignedIn,
  syncing
}: MarwaViewProps) {
  const [sessionNotes, setSessionNotes] = useState('');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [showScience, setShowScience] = useState(false);
  const [recoveryChecked, setRecoveryChecked] = useState<Record<string, boolean>>({});

  const marwaWorkouts = useMemo(
    () => workouts.filter((w) => getWorkoutOwner(w) === 'marwa'),
    [workouts]
  );
  const zeinWorkouts = useMemo(
    () => workouts.filter((w) => getWorkoutOwner(w) === 'zein'),
    [workouts]
  );

  const weekStart = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 6);
    return d.toISOString().slice(0, 10);
  }, []);

  const marwaDoneThisWeek = useMemo(() => {
    const set = new Set<WorkoutDayId>();
    for (const w of marwaWorkouts) {
      if (w.date >= weekStart) set.add(w.dayId);
    }
    return set;
  }, [marwaWorkouts, weekStart]);

  const zeinWeekCount = useMemo(
    () => zeinWorkouts.filter((w) => w.date >= weekStart).length,
    [zeinWorkouts, weekStart]
  );
  const marwaWeekCount = useMemo(
    () => marwaWorkouts.filter((w) => w.date >= weekStart).length,
    [marwaWorkouts, weekStart]
  );

  const dayDef = useMemo(
    () => MARWA_WORKOUT_DAYS.find((d) => d.id === selectedDayId) ?? MARWA_WORKOUT_DAYS[0],
    [selectedDayId]
  );

  const priorSession = useMemo(
    () => marwaWorkouts.find((w) => w.dayId === selectedDayId),
    [marwaWorkouts, selectedDayId]
  );

  const buildDraftSets = (dayId: WorkoutDayId) => {
    const def = MARWA_WORKOUT_DAYS.find((d) => d.id === dayId) ?? MARWA_WORKOUT_DAYS[0];
    const prior = marwaWorkouts.find((w) => w.dayId === dayId);
    const draft: Record<string, SetLog[]> = {};

    for (const ex of def.exercises) {
      const priorEx = prior?.exercises.find((e) => e.exerciseId === ex.id);
      const minRepGuess = parseInt(ex.repRange, 10) || 10;

      draft[ex.id] = Array.from({ length: ex.targetSets }, (_, i) => {
        const prevSet = priorEx?.sets[i];
        return {
          setNumber: i + 1,
          loadKg: prevSet ? prevSet.loadKg : ex.defaultLoadKg,
          reps: prevSet ? prevSet.reps : minRepGuess,
          completed: false
        };
      });
    }
    return draft;
  };

  const [setsByExercise, setSetsByExercise] = useState<Record<string, SetLog[]>>(() =>
    buildDraftSets(selectedDayId)
  );

  useEffect(() => {
    setSetsByExercise(buildDraftSets(selectedDayId));
    setElapsedSec(0);
    setTimerActive(false);
    setSessionNotes('');
    setRecoveryChecked({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDayId]);

  useEffect(() => {
    if (!timerActive) return;
    const id = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [timerActive]);

  const completedSetsCount = useMemo(
    () => Object.values(setsByExercise).flat().filter((s) => s.completed).length,
    [setsByExercise]
  );

  const totalTargetSets = useMemo(
    () => Object.values(setsByExercise).flat().length,
    [setsByExercise]
  );

  const liveVolumeKg = useMemo(() => {
    let total = 0;
    for (const sets of Object.values(setsByExercise)) {
      for (const s of sets) {
        if (s.completed) {
          total += (s.loadKg > 0 ? s.loadKg : 55) * s.reps;
        }
      }
    }
    return Math.round(total);
  }, [setsByExercise]);

  const sessionProgressRatio = totalTargetSets > 0 ? completedSetsCount / totalTargetSets : 0;

  const updateSetField = (exerciseId: string, setIndex: number, field: 'loadKg' | 'reps', value: number) => {
    setSetsByExercise((prev) => {
      const rows = [...(prev[exerciseId] || [])];
      rows[setIndex] = { ...rows[setIndex], [field]: Math.max(0, value) };
      return { ...prev, [exerciseId]: rows };
    });
  };

  const toggleSetDone = (exerciseId: string, setIndex: number, restSeconds: number, displayName: string) => {
    if (!timerActive) setTimerActive(true);
    setSetsByExercise((prev) => {
      const rows = [...(prev[exerciseId] || [])];
      const nextDone = !rows[setIndex].completed;
      rows[setIndex] = { ...rows[setIndex], completed: nextDone };
      if (nextDone) {
        onStartRest(restSeconds, displayName);
      }
      return { ...prev, [exerciseId]: rows };
    });
  };

  const addExtraSet = (exerciseId: string) => {
    setSetsByExercise((prev) => {
      const rows = [...(prev[exerciseId] || [])];
      const last = rows[rows.length - 1] ?? { setNumber: 0, loadKg: 0, reps: 10, completed: false };
      rows.push({
        setNumber: rows.length + 1,
        loadKg: last.loadKg,
        reps: last.reps,
        completed: false
      });
      return { ...prev, [exerciseId]: rows };
    });
  };

  const removeSet = (exerciseId: string, setIndex: number) => {
    setSetsByExercise((prev) => {
      const rows = (prev[exerciseId] || [])
        .filter((_, i) => i !== setIndex)
        .map((s, idx) => ({ ...s, setNumber: idx + 1 }));
      return { ...prev, [exerciseId]: rows };
    });
  };

  const handleFinishSession = () => {
    const exercises: ExerciseLog[] = [];
    let totalSets = 0;
    let totalReps = 0;
    let totalVolumeKg = 0;

    for (const ex of dayDef.exercises) {
      const loggedSets = (setsByExercise[ex.id] || []).filter((s) => s.completed);
      if (loggedSets.length === 0) continue;

      for (const s of loggedSets) {
        totalSets += 1;
        totalReps += s.reps;
        totalVolumeKg += (s.loadKg > 0 ? s.loadKg : 55) * s.reps;
      }
      exercises.push({
        exerciseId: ex.id,
        name: ex.name,
        sets: loggedSets
      });
    }

    if (totalSets === 0) {
      window.alert('Check off at least one completed set before finishing the session.');
      return;
    }

    const log: WorkoutLog = {
      id: `marwa-w-${Date.now()}`,
      date: getTodayIso(),
      dayId: dayDef.id,
      dayTitle: `Marwa · ${dayDef.title}`,
      durationSeconds: elapsedSec || dayDef.estimatedMinutes * 60,
      totalSets,
      totalReps,
      totalVolumeKg: Math.round(totalVolumeKg),
      notes: sessionNotes.trim(),
      exercises,
      createdAt: new Date().toISOString()
    };

    onSaveWorkout(log);
    setSetsByExercise(buildDraftSets(selectedDayId));
    setElapsedSec(0);
    setTimerActive(false);
    setSessionNotes('');
  };

  const handleLogRecoveryDay = () => {
    const tasks = dayDef.recoveryChecklist || [];
    const doneTasks = tasks.filter((t) => recoveryChecked[t.id]);
    const completedCount = doneTasks.length || tasks.length;

    const log: WorkoutLog = {
      id: `marwa-w-${Date.now()}`,
      date: getTodayIso(),
      dayId: dayDef.id,
      dayTitle: `Marwa · ${dayDef.title}`,
      durationSeconds: dayDef.estimatedMinutes * 60,
      totalSets: completedCount,
      totalReps: completedCount,
      totalVolumeKg: 0,
      notes:
        sessionNotes.trim() ||
        doneTasks.map((t) => t.title).join(' | ') ||
        'Active recovery, incline steps & core mobility completed.',
      exercises: [
        {
          exerciseId: `marwa-${dayDef.id}`,
          name: dayDef.title,
          sets: [
            {
              setNumber: 1,
              loadKg: 0,
              reps: completedCount,
              completed: true
            }
          ]
        }
      ],
      createdAt: new Date().toISOString()
    };

    onSaveWorkout(log);
    setRecoveryChecked({});
    setSessionNotes('');
  };

  return (
    <section>
      <div className="couple-strip">
        <div className="couple-card">
          <div className="couple-card-head">
            <span className="partner-pill zein">Zein · Home</span>
            <span className="tabular" style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 600 }}>
              {zeinWeekCount} sessions this week
            </span>
          </div>
          <div style={{ fontSize: 13.5, fontWeight: 700, marginTop: 6 }}>
            {zeinWorkouts[0]
              ? `${zeinWorkouts[0].dayTitle} (${zeinWorkouts[0].date})`
              : 'No home sessions logged yet'}
          </div>
        </div>

        <div className="couple-card">
          <div className="couple-card-head">
            <span className="partner-pill marwa">
              <Heart size={11} />
              <span>Marwa · Gym</span>
            </span>
            <span className="tabular" style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 600 }}>
              {marwaWeekCount} sessions this week
            </span>
          </div>
          <div style={{ fontSize: 13.5, fontWeight: 700, marginTop: 6 }}>
            {marwaWorkouts[0]
              ? `${marwaWorkouts[0].dayTitle.replace(/^Marwa ·\s*/, '')} (${marwaWorkouts[0].date})`
              : 'Ready for Day 1 at the gym'}
          </div>
        </div>

        <div className="couple-actions">
          {isSignedIn && (
            <button type="button" className="btn btn-secondary btn-sm" disabled={syncing} onClick={() => void onRefreshSync()}>
              <RefreshCw size={14} />
              <span>{syncing ? 'Syncing...' : 'Sync'}</span>
            </button>
          )}
          <button type="button" className="btn btn-secondary btn-sm" onClick={onGoToHistory}>
            View couple history
          </button>
        </div>
      </div>

      <div className="hero-banner">
        <div>
          <div className="hero-kicker">
            <Sparkles size={13} />
            <span>
              Marwa&apos;s Gym Plan · Day {dayDef.dayNumber} · {dayDef.weekdayLabel} · ~{dayDef.estimatedMinutes} min
            </span>
          </div>
          <h1 className="hero-title">{dayDef.title}</h1>
          <p className="hero-desc">
            {dayDef.subtitle}.{' '}
            {dayDef.isRecoveryDay
              ? 'Active recovery day keeps glutes & hamstrings fresh, boosts blood flow, and reinforces deep waist control.'
              : '3×/week glutes & legs + posture upper body + waist-safe core. Checking any set starts your rest timer automatically.'}
          </p>
        </div>

        {!dayDef.isRecoveryDay ? (
          <button type="button" className="btn btn-primary" onClick={handleFinishSession}>
            Finish session ({completedSetsCount}/{totalTargetSets} sets)
          </button>
        ) : (
          <button type="button" className="btn btn-primary" onClick={handleLogRecoveryDay}>
            <CheckCircle2 size={16} />
            <span>Log recovery day</span>
          </button>
        )}
      </div>

      <div className="week-strip" role="tablist" aria-label="Marwa 7-day gym split">
        {MARWA_WORKOUT_DAYS.map((day) => {
          const isActive = day.id === selectedDayId;
          const isDone = marwaDoneThisWeek.has(day.id);
          return (
            <button
              key={day.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`day-card ${day.isRecoveryDay ? 'is-recovery' : ''} ${isActive ? 'active' : ''}`}
              onClick={() => onSelectDay(day.id)}
            >
              <div className="day-card-top">
                <span className="day-num tabular">
                  Day {day.dayNumber} · {day.weekdayLabel}
                </span>
                {isDone ? (
                  <span className="day-card-badge done">
                    <CheckCircle2 size={10} style={{ verticalAlign: 'middle', marginRight: 2 }} />
                    Done
                  </span>
                ) : day.isRecoveryDay ? (
                  <span className="day-card-badge">Rest</span>
                ) : null}
              </div>
              <div className="day-card-title">{day.shortTitle}</div>
              <div className="day-card-sub">{day.subtitle}</div>
            </button>
          );
        })}
      </div>

      <div className="panel panel-pad" style={{ marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <BookOpen size={16} style={{ color: 'var(--accent)' }} />
            <strong style={{ fontSize: 14 }}>Science &amp; Coach Evidence (Contreras · Nippard · PubMed)</strong>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowScience((v) => !v)}>
            {showScience ? 'Hide science & links' : 'Show science & PubMed links'}
          </button>
        </div>

        {showScience && (
          <div style={{ marginTop: 14, display: 'grid', gap: 12 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 10 }}>
              {MARWA_COACH_PRINCIPLES.map((item) => (
                <div
                  key={item.coach}
                  style={{
                    background: 'var(--surface-2)',
                    border: '1px solid var(--border)',
                    borderRadius: 9,
                    padding: '10px 12px'
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: 13 }}>{item.coach}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 4 }}>{item.detail}</div>
                </div>
              ))}
            </div>

            <div style={{ display: 'grid', gap: 10 }}>
              {MARWA_SCIENCE_CITATIONS.map((cite) => (
                <div
                  key={cite.pillar}
                  style={{
                    background: 'var(--surface-subtle)',
                    border: '1px solid var(--border)',
                    borderRadius: 9,
                    padding: '11px 13px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, flexWrap: 'wrap' }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 13.5 }}>{cite.pillar}</div>
                      <div style={{ fontSize: 12, color: 'var(--accent)', fontWeight: 600, marginTop: 2 }}>{cite.study}</div>
                    </div>
                    <a className="form-link" href={cite.url} target="_blank" rel="noopener noreferrer">
                      <ExternalLink size={13} />
                      <span>PubMed</span>
                    </a>
                  </div>
                  <p style={{ margin: '6px 0 4px', fontSize: 12.5, color: 'var(--muted)' }}>{cite.claim}</p>
                  <div style={{ fontSize: 12.5, fontWeight: 600 }}>Coach takeaway: {cite.takeaway}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {dayDef.isRecoveryDay ? (
        <div className="panel">
          <div className="panel-header">
            <div>
              <h2 style={{ fontSize: 18 }}>Active Recovery &amp; Waist Mobility Checklist</h2>
              <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                Check off today&apos;s recovery habits and log them to your shared Zein &amp; Marwa ledger.
              </div>
            </div>
          </div>
          <div className="recovery-list">
            {(dayDef.recoveryChecklist || []).map((item) => {
              const checked = Boolean(recoveryChecked[item.id]);
              return (
                <div key={item.id} className={`recovery-row ${checked ? 'done' : ''}`}>
                  <button
                    type="button"
                    className={`check-btn ${checked ? 'done' : ''}`}
                    aria-label={`Toggle ${item.title}`}
                    onClick={() =>
                      setRecoveryChecked((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                    }
                  >
                    <Check size={16} />
                  </button>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{item.title}</div>
                    <div style={{ fontSize: 13.5, color: 'var(--muted)', marginTop: 3 }}>{item.detail}</div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="panel-pad" style={{ borderTop: '1px solid var(--border)' }}>
            <div className="field">
              <label htmlFor="marwa-recovery-notes">Recovery notes (optional — incline speed, steps, energy)</label>
              <input
                id="marwa-recovery-notes"
                className="input"
                placeholder="e.g., 25 min incline 9%, felt great, deep core vacuums done."
                value={sessionNotes}
                onChange={(e) => setSessionNotes(e.target.value)}
              />
            </div>
            <div style={{ marginTop: 12, display: 'flex', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-primary" onClick={handleLogRecoveryDay}>
                <CheckCircle2 size={16} />
                <span>Log Marwa recovery day</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="session-progress-bar">
            <div className="session-progress-meta tabular">
              <span>
                Session progress: {completedSetsCount} / {totalTargetSets} sets completed
              </span>
              <span>Live volume: {liveVolumeKg.toLocaleString()} kg</span>
            </div>
            <div className="progress-track">
              <div className="progress-fill protein" style={{ transform: `scaleX(${sessionProgressRatio})` }} />
            </div>
          </div>

          <div className="workout-toolbar">
            <div style={{ fontSize: 13.5, fontWeight: 600 }}>
              Full Gym Routine · Focus: Glutes, Legs, Hourglass Taper &amp; Waist-Safe Core
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <div className="session-clock tabular">
                <Clock size={15} />
                <span>{formatTime(elapsedSec)}</span>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setTimerActive((v) => !v)}>
                {timerActive ? 'Pause clock' : 'Start clock'}
              </button>
            </div>
          </div>

          <div className="intensity-banner">
            <strong>Coach rule:</strong> Leave 1–2 reps in reserve on working sets with clean control at peak squeeze and deep bottom stretch. Avoid heavy weighted side bends that widen obliques — build waist definition with bracing, progressive leg/glute strength, and nutrition.
          </div>

          <div className="exercise-list">
            {dayDef.exercises.map((ex, idx) => {
              const sets = setsByExercise[ex.id] || [];
              const exDoneCount = sets.filter((s) => s.completed).length;
              const allExDone = sets.length > 0 && exDoneCount === sets.length;
              const priorEx = priorSession?.exercises.find((e) => e.exerciseId === ex.id);

              return (
                <article key={ex.id} className={`exercise-card ${allExDone ? 'is-complete' : ''}`}>
                  <div className="exercise-head">
                    <div>
                      <div className="exercise-name-row">
                        <span className="exercise-index tabular">{idx + 1}</span>
                        <h2 className="exercise-title">{ex.name}</h2>
                        <span className="muscle-tag">{ex.muscleGroup}</span>
                        <span className={`exercise-done-pill tabular ${allExDone ? 'all-done' : ''}`}>
                          {exDoneCount}/{sets.length} sets
                        </span>
                      </div>
                      <div className="exercise-meta tabular">
                        <span>
                          Target: {ex.targetSets} sets × {ex.repRange}
                        </span>
                        <span>Effort: {ex.rirTarget}</span>
                        <span>Rest: {ex.restSeconds}s</span>
                      </div>
                    </div>

                    <div className="exercise-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => onStartRest(ex.restSeconds, ex.name)}
                      >
                        <Timer size={14} />
                        <span>Start {ex.restSeconds}s rest</span>
                      </button>
                      <a className="form-link" href={ex.videoUrl} target="_blank" rel="noopener noreferrer">
                        <ExternalLink size={14} />
                        <span>Watch form ({ex.videoCoach})</span>
                      </a>
                    </div>
                  </div>

                  <div className="cue-strip">
                    <div>
                      <strong>Gym setup:</strong> {ex.equipmentSetup}
                    </div>
                    <div>
                      <strong>Progression cue:</strong> {ex.progressionRule}
                    </div>
                  </div>

                  <div className="set-table-wrap">
                    <table className="set-table">
                      <thead>
                        <tr>
                          <th className="col-set" style={{ width: 48 }}>Set</th>
                          <th className="col-prev">Prev</th>
                          <th>{ex.loadLabel}</th>
                          <th>Reps</th>
                          <th className="col-done" style={{ width: 54 }}>Done</th>
                          <th className="col-del" style={{ width: 36 }} aria-label="Remove set" />
                        </tr>
                      </thead>
                      <tbody>
                        {sets.map((setRow, sIdx) => {
                          const prev = priorEx?.sets[sIdx];
                          return (
                            <tr key={setRow.setNumber} className={setRow.completed ? 'set-done' : ''}>
                              <td className="col-set tabular" style={{ fontWeight: 700 }}>
                                <div>{setRow.setNumber}</div>
                                {prev && (
                                  <div className="mobile-prev">
                                    {prev.loadKg}×{prev.reps}
                                  </div>
                                )}
                              </td>
                              <td className="col-prev tabular" style={{ fontSize: 12.5, color: 'var(--muted)' }}>
                                {prev ? `${prev.loadKg}×${prev.reps}` : '—'}
                              </td>
                              <td>
                                <input
                                  type="number"
                                  step="0.5"
                                  min="0"
                                  className="num-input"
                                  aria-label={`${ex.name} set ${setRow.setNumber} load`}
                                  value={setRow.loadKg}
                                  onChange={(e) => updateSetField(ex.id, sIdx, 'loadKg', Number(e.target.value))}
                                />
                              </td>
                              <td>
                                <div className="rep-stepper">
                                  <button
                                    type="button"
                                    className="step-btn"
                                    aria-label={`Decrease ${ex.name} set ${setRow.setNumber} reps`}
                                    onClick={() => updateSetField(ex.id, sIdx, 'reps', Math.max(0, setRow.reps - 1))}
                                  >
                                    -
                                  </button>
                                  <input
                                    type="number"
                                    step="1"
                                    min="0"
                                    className="num-input"
                                    aria-label={`${ex.name} set ${setRow.setNumber} reps`}
                                    value={setRow.reps}
                                    onChange={(e) => updateSetField(ex.id, sIdx, 'reps', Number(e.target.value))}
                                  />
                                  <button
                                    type="button"
                                    className="step-btn"
                                    aria-label={`Increase ${ex.name} set ${setRow.setNumber} reps`}
                                    onClick={() => updateSetField(ex.id, sIdx, 'reps', setRow.reps + 1)}
                                  >
                                    +
                                  </button>
                                </div>
                              </td>
                              <td className="col-done">
                                <button
                                  type="button"
                                  className={`check-btn ${setRow.completed ? 'done' : ''}`}
                                  aria-label={`Mark set ${setRow.setNumber} complete`}
                                  onClick={() => toggleSetDone(ex.id, sIdx, ex.restSeconds, ex.name)}
                                >
                                  <Check size={16} />
                                </button>
                              </td>
                              <td className="col-del">
                                {sets.length > 1 && (
                                  <button
                                    type="button"
                                    className="btn btn-ghost btn-sm"
                                    aria-label="Delete set"
                                    onClick={() => removeSet(ex.id, sIdx)}
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div style={{ padding: '8px 14px', borderTop: '1px solid var(--border)' }}>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => addExtraSet(ex.id)}>
                      <Plus size={14} />
                      <span>Add set</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="panel panel-pad" style={{ marginTop: 18 }}>
            <div className="field">
              <label htmlFor="marwa-session-notes">Session notes (optional — hip thrust weight, glute pump, core control)</label>
              <textarea
                id="marwa-session-notes"
                className="input"
                rows={2}
                placeholder="e.g., Hip thrust moved up +5 kg cleanly with 1-sec squeeze at top!"
                value={sessionNotes}
                onChange={(e) => setSessionNotes(e.target.value)}
              />
            </div>
            <div style={{ marginTop: 12, display: 'flex', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-primary" onClick={handleFinishSession}>
                Finish Marwa session ({completedSetsCount}/{totalTargetSets} sets)
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
