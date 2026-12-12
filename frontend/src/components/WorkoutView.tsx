import { useEffect, useMemo, useState } from 'react';
import { Check, CheckCircle2, Clock, ExternalLink, Plus, Timer, Trash2 } from 'lucide-react';
import { WORKOUT_DAYS } from '../data/program';
import { EIGHT_WEEK_ROADMAP } from '../data/science';
import { ExerciseLog, SetLog, WorkoutDayId, WorkoutLog } from '../types';
import { getTodayIso } from '../utils/heatmap';
import { getWorkoutOwner } from '../utils/storage';
import { formatTime } from './RestTimer';

interface WorkoutViewProps {
  selectedDayId: WorkoutDayId;
  onSelectDay: (dayId: WorkoutDayId) => void;
  hasPullUpBar: boolean;
  onTogglePullUpBar: (hasBar: boolean) => void;
  workouts: WorkoutLog[];
  onSaveWorkout: (log: WorkoutLog) => void;
  onStartRest: (seconds: number, exerciseName: string) => void;
}

export function WorkoutView({
  selectedDayId,
  onSelectDay,
  hasPullUpBar,
  onTogglePullUpBar,
  workouts,
  onSaveWorkout,
  onStartRest
}: WorkoutViewProps) {
  const [sessionNotes, setSessionNotes] = useState('');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [showRoadmap, setShowRoadmap] = useState(false);
  const [recoveryChecked, setRecoveryChecked] = useState<Record<string, boolean>>({});

  const dayDef = useMemo(
    () => WORKOUT_DAYS.find((d) => d.id === selectedDayId) ?? WORKOUT_DAYS[0],
    [selectedDayId]
  );

  const priorSession = useMemo(
    () => workouts.find((w) => getWorkoutOwner(w) === 'zein' && w.dayId === selectedDayId),
    [workouts, selectedDayId]
  );

  const buildDraftSets = (dayId: WorkoutDayId, usePullUpBar: boolean) => {
    const def = WORKOUT_DAYS.find((d) => d.id === dayId) ?? WORKOUT_DAYS[0];
    const prior = workouts.find((w) => getWorkoutOwner(w) === 'zein' && w.dayId === dayId);
    const draft: Record<string, SetLog[]> = {};

    for (const ex of def.exercises) {
      const priorEx = prior?.exercises.find((e) => e.exerciseId === ex.id);
      const minRepGuess = parseInt(ex.repRange, 10) || 10;
      const defaultLoad = !usePullUpBar && ex.requiresPullUpBar ? 16 : ex.defaultLoadKg;

      draft[ex.id] = Array.from({ length: ex.targetSets }, (_, i) => {
        const prevSet = priorEx?.sets[i];
        return {
          setNumber: i + 1,
          loadKg: prevSet ? prevSet.loadKg : defaultLoad,
          reps: prevSet ? prevSet.reps : minRepGuess,
          completed: false
        };
      });
    }
    return draft;
  };

  const [setsByExercise, setSetsByExercise] = useState<Record<string, SetLog[]>>(() =>
    buildDraftSets(selectedDayId, hasPullUpBar)
  );

  useEffect(() => {
    setSetsByExercise(buildDraftSets(selectedDayId, hasPullUpBar));
    setElapsedSec(0);
    setTimerActive(false);
    setSessionNotes('');
    setRecoveryChecked({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDayId, hasPullUpBar]);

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
          total += (s.loadKg > 0 ? s.loadKg : 75) * s.reps;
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
      const useAlt = !hasPullUpBar && ex.requiresPullUpBar && ex.noBarAlternative;
      const displayName = useAlt ? ex.noBarAlternative!.name : ex.name;
      const loggedSets = (setsByExercise[ex.id] || []).filter((s) => s.completed);
      if (loggedSets.length === 0) continue;

      for (const s of loggedSets) {
        totalSets += 1;
        totalReps += s.reps;
        totalVolumeKg += (s.loadKg > 0 ? s.loadKg : 75) * s.reps;
      }
      exercises.push({
        exerciseId: ex.id,
        name: displayName,
        sets: loggedSets
      });
    }

    if (totalSets === 0) {
      window.alert('Check off at least one completed set before finishing the session.');
      return;
    }

    const log: WorkoutLog = {
      id: `w-${Date.now()}`,
      date: getTodayIso(),
      dayId: dayDef.id,
      dayTitle: dayDef.title,
      durationSeconds: elapsedSec || dayDef.estimatedMinutes * 60,
      totalSets,
      totalReps,
      totalVolumeKg: Math.round(totalVolumeKg),
      notes: sessionNotes.trim(),
      exercises,
      createdAt: new Date().toISOString()
    };

    onSaveWorkout(log);
    setSetsByExercise(buildDraftSets(selectedDayId, hasPullUpBar));
    setElapsedSec(0);
    setTimerActive(false);
    setSessionNotes('');
  };

  const handleLogRecoveryDay = () => {
    const tasks = dayDef.recoveryChecklist || [];
    const doneTasks = tasks.filter((t) => recoveryChecked[t.id]);
    const completedCount = doneTasks.length || tasks.length;

    const log: WorkoutLog = {
      id: `w-${Date.now()}`,
      date: getTodayIso(),
      dayId: dayDef.id,
      dayTitle: dayDef.title,
      durationSeconds: dayDef.estimatedMinutes * 60,
      totalSets: completedCount,
      totalReps: completedCount,
      totalVolumeKg: 0,
      notes:
        sessionNotes.trim() ||
        doneTasks.map((t) => t.title).join(' | ') ||
        'Active recovery & mobility completed.',
      exercises: [
        {
          exerciseId: dayDef.id,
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
      <div className="hero-banner">
        <div>
          <div className="hero-kicker">
            Day {dayDef.dayNumber} · {dayDef.weekdayLabel} · ~{dayDef.estimatedMinutes} min
          </div>
          <h1 className="hero-title">{dayDef.title}</h1>
          <p className="hero-desc">
            {dayDef.subtitle}.{' '}
            {dayDef.isRecoveryDay
              ? 'Scheduled recovery day — hit your steps, mobility flow, protein, and sleep to grow stronger for your next lifting session.'
              : 'Checking off any set automatically triggers your exercise rest timer.'}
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

      <div className="week-strip" role="tablist" aria-label="Full 7-day weekly split">
        {WORKOUT_DAYS.map((day) => {
          const isActive = day.id === selectedDayId;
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
                {day.isRecoveryDay && <span className="day-card-badge">Rest</span>}
              </div>
              <div className="day-card-title">{day.shortTitle}</div>
              <div className="day-card-sub">{day.subtitle}</div>
            </button>
          );
        })}
      </div>

      {dayDef.isRecoveryDay ? (
        <div className="panel">
          <div className="panel-header">
            <div>
              <h2 style={{ fontSize: 18 }}>Recovery & Mobility Checklist</h2>
              <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                Muscle growth happens during recovery between lifting days. Check off today's habits and log it to your streak.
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
              <label htmlFor="recovery-notes">Recovery notes (optional — step count, energy, soreness)</label>
              <input
                id="recovery-notes"
                className="input"
                placeholder="e.g., 9,400 steps, shoulder mobility done, soreness fading."
                value={sessionNotes}
                onChange={(e) => setSessionNotes(e.target.value)}
              />
            </div>
            <div style={{ marginTop: 12, display: 'flex', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-primary" onClick={handleLogRecoveryDay}>
                <CheckCircle2 size={16} />
                <span>Log recovery day to history</span>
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
            <label className="toggle-label">
              <input
                type="checkbox"
                checked={!hasPullUpBar}
                onChange={(e) => onTogglePullUpBar(!e.target.checked)}
              />
              <span>No pull-up bar yet (use backpack & table/doorway alternatives)</span>
            </label>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <div className="session-clock tabular">
                <Clock size={15} />
                <span>{formatTime(elapsedSec)}</span>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setTimerActive((v) => !v)}>
                {timerActive ? 'Pause clock' : 'Start clock'}
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowRoadmap((v) => !v)}>
                {showRoadmap ? 'Hide 8-week roadmap' : '8-week roadmap'}
              </button>
            </div>
          </div>

          <div className="intensity-banner">
            <strong>Intensity rule:</strong> On your first 2 sets of an exercise, stop 1–2 reps before failure (form stays crisp). On your final set, push to technical failure (cannot complete another clean rep).
            {showRoadmap && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10, marginTop: 12 }}>
                {EIGHT_WEEK_ROADMAP.map((item) => (
                  <div
                    key={item.phase}
                    style={{
                      background: 'var(--surface)',
                      border: '1px solid var(--border)',
                      borderRadius: 8,
                      padding: '9px 11px',
                      fontSize: 12.5
                    }}
                  >
                    <div style={{ fontWeight: 700 }}>{item.phase}</div>
                    <div style={{ color: 'var(--muted)', marginTop: 2 }}>{item.focus}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="exercise-list">
            {dayDef.exercises.map((ex, idx) => {
              const useAlt = !hasPullUpBar && ex.requiresPullUpBar && ex.noBarAlternative;
              const title = useAlt ? ex.noBarAlternative!.name : ex.name;
              const setupTip = useAlt ? ex.noBarAlternative!.equipmentSetup : ex.equipmentSetup;
              const videoUrl = useAlt ? ex.noBarAlternative!.videoUrl : ex.videoUrl;
              const videoCoach = useAlt ? ex.noBarAlternative!.videoCoach : ex.videoCoach;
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
                        <h2 className="exercise-title">{title}</h2>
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
                        onClick={() => onStartRest(ex.restSeconds, title)}
                      >
                        <Timer size={14} />
                        <span>Start {ex.restSeconds}s rest</span>
                      </button>
                      <a className="form-link" href={videoUrl} target="_blank" rel="noopener noreferrer">
                        <ExternalLink size={14} />
                        <span>Watch form ({videoCoach})</span>
                      </a>
                    </div>
                  </div>

                  <div className="cue-strip">
                    <div>
                      <strong>Home setup:</strong> {setupTip}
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
                                  aria-label={`${title} set ${setRow.setNumber} load`}
                                  value={setRow.loadKg}
                                  onChange={(e) => updateSetField(ex.id, sIdx, 'loadKg', Number(e.target.value))}
                                />
                              </td>
                              <td>
                                <div className="rep-stepper">
                                  <button
                                    type="button"
                                    className="step-btn"
                                    aria-label={`Decrease ${title} set ${setRow.setNumber} reps`}
                                    onClick={() => updateSetField(ex.id, sIdx, 'reps', Math.max(0, setRow.reps - 1))}
                                  >
                                    -
                                  </button>
                                  <input
                                    type="number"
                                    step="1"
                                    min="0"
                                    className="num-input"
                                    aria-label={`${title} set ${setRow.setNumber} reps`}
                                    value={setRow.reps}
                                    onChange={(e) => updateSetField(ex.id, sIdx, 'reps', Number(e.target.value))}
                                  />
                                  <button
                                    type="button"
                                    className="step-btn"
                                    aria-label={`Increase ${title} set ${setRow.setNumber} reps`}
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
                                  onClick={() => toggleSetDone(ex.id, sIdx, ex.restSeconds, title)}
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
              <label htmlFor="session-notes">Session notes (optional — pumps, joint feel, backpack load added)</label>
              <textarea
                id="session-notes"
                className="input"
                rows={2}
                placeholder="e.g., Added 2 kg more in backpack for push-ups; pull-up reps up by +2."
                value={sessionNotes}
                onChange={(e) => setSessionNotes(e.target.value)}
              />
            </div>
            <div style={{ marginTop: 12, display: 'flex', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-primary" onClick={handleFinishSession}>
                Finish session ({completedSetsCount}/{totalTargetSets} sets)
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
