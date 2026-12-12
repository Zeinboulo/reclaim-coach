import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Heart, RefreshCw, Trash2 } from 'lucide-react';
import { AppState, DayActivityMetric } from '../types';
import { buildYearHeatmap } from '../utils/heatmap';
import { getWorkoutOwner } from '../utils/storage';

interface HistoryViewProps {
  state: AppState;
  isSignedIn: boolean;
  syncing: boolean;
  onRefreshSync: () => Promise<void>;
  onDeleteWorkout: (id: string) => void;
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function describeLevel(level: DayActivityMetric['level']): string {
  switch (level) {
    case 4:
      return 'Peak day (Workout + ≥85% protein/calories + creatine)';
    case 3:
      return 'Strong day (Workout + partial diet or creatine)';
    case 2:
      return 'Solid day (Workout completed or ≥85% nutrition target)';
    case 1:
      return 'Logged check-in (Partial meals, water, or weigh-in)';
    default:
      return 'Rest / no activity logged';
  }
}

export function HistoryView({ state, isSignedIn, syncing, onRefreshSync, onDeleteWorkout }: HistoryViewProps) {
  const [athleteFilter, setAthleteFilter] = useState<'all' | 'zein' | 'marwa'>('all');

  const counts = useMemo(() => {
    let zein = 0;
    let marwa = 0;
    for (const w of state.workouts) {
      if (getWorkoutOwner(w) === 'marwa') marwa += 1;
      else zein += 1;
    }
    return { all: state.workouts.length, zein, marwa };
  }, [state.workouts]);

  const filteredWorkouts = useMemo(() => {
    if (athleteFilter === 'all') return state.workouts;
    return state.workouts.filter((w) => getWorkoutOwner(w) === athleteFilter);
  }, [state.workouts, athleteFilter]);

  const filteredState = useMemo(
    () => ({
      ...state,
      workouts: filteredWorkouts
    }),
    [state, filteredWorkouts]
  );

  const { days, stats } = useMemo(() => buildYearHeatmap(filteredState, 364), [filteredState]);
  const [selectedDayDate, setSelectedDayDate] = useState<string>(() => days[days.length - 1]?.date ?? '');
  const selectedDay = useMemo(
    () => days.find((d) => d.date === selectedDayDate) ?? days[days.length - 1],
    [days, selectedDayDate]
  );
  const [expandedWorkoutId, setExpandedWorkoutId] = useState<string | null>(null);

  const monthMarkers = useMemo(() => {
    const markers: Array<{ label: string; colIndex: number }> = [];
    let lastMonth = -1;
    for (let i = 0; i < days.length; i += 7) {
      const m = new Date(`${days[i].date}T12:00:00`).getMonth();
      if (m !== lastMonth) {
        markers.push({ label: MONTH_NAMES[m], colIndex: Math.floor(i / 7) });
        lastMonth = m;
      }
    }
    return markers;
  }, [days]);

  const weeklyVolume = useMemo(() => {
    const buckets: Array<{ label: string; sets: number }> = [];
    const totalWeeks = 8;
    const now = new Date();
    now.setHours(12, 0, 0, 0);

    for (let w = totalWeeks - 1; w >= 0; w--) {
      const end = new Date(now);
      end.setDate(now.getDate() - w * 7);
      const start = new Date(end);
      start.setDate(end.getDate() - 6);
      const startIso = start.toISOString().slice(0, 10);
      const endIso = end.toISOString().slice(0, 10);

      const sets = filteredWorkouts
        .filter((item) => item.date >= startIso && item.date <= endIso)
        .reduce((sum, item) => sum + item.totalSets, 0);

      buckets.push({
        label: startIso.slice(5),
        sets
      });
    }
    return buckets;
  }, [filteredWorkouts]);

  const maxWeeklySets = Math.max(20, ...weeklyVolume.map((b) => b.sets));

  return (
    <section>
      <div className="hero-banner">
        <div>
          <div className="hero-kicker">52-Week Productivity Ledger</div>
          <h1 className="hero-title">Training & Diet History</h1>
          <p className="hero-desc">
            Every completed lifting session, recovery check-in, high-protein day, and creatine check-in lights up your GitHub-style consistency grid. Click any square to inspect that day.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <div className="filter-pills" role="group" aria-label="Filter history by partner">
            <button
              type="button"
              className={`filter-pill ${athleteFilter === 'all' ? 'active' : ''}`}
              onClick={() => setAthleteFilter('all')}
            >
              All ({counts.all})
            </button>
            <button
              type="button"
              className={`filter-pill ${athleteFilter === 'zein' ? 'active' : ''}`}
              onClick={() => setAthleteFilter('zein')}
            >
              Zein ({counts.zein})
            </button>
            <button
              type="button"
              className={`filter-pill ${athleteFilter === 'marwa' ? 'active' : ''}`}
              onClick={() => setAthleteFilter('marwa')}
            >
              <Heart size={11} />
              <span>Marwa ({counts.marwa})</span>
            </button>
          </div>
          {isSignedIn && (
            <button type="button" className="btn btn-secondary" disabled={syncing} onClick={() => void onRefreshSync()}>
              <RefreshCw size={15} />
              <span>{syncing ? 'Syncing...' : 'Refresh sync'}</span>
            </button>
          )}
        </div>
      </div>

      <div className="kpi-strip">
        <div className="kpi-box">
          <div className="kpi-label">Current streak</div>
          <div className="kpi-number tabular">{stats.currentStreak} days</div>
        </div>
        <div className="kpi-box">
          <div className="kpi-label">Longest streak</div>
          <div className="kpi-number tabular">{stats.longestStreak} days</div>
        </div>
        <div className="kpi-box">
          <div className="kpi-label">Workouts logged</div>
          <div className="kpi-number tabular">{stats.totalWorkouts}</div>
        </div>
        <div className="kpi-box">
          <div className="kpi-label">30-day adherence / BW</div>
          <div className="kpi-number tabular">{stats.consistency30dPct}% ({stats.latestBodyweightKg} kg)</div>
        </div>
      </div>

      <div className="panel panel-pad" style={{ marginBottom: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 10 }}>
          <h2 style={{ fontSize: 17 }}>52-Week Consistency Heatmap</h2>
          <div className="heatmap-legend">
            <span>Less</span>
            {[0, 1, 2, 3, 4].map((lvl) => (
              <span
                key={lvl}
                className={`heat-cell heat-${lvl}`}
                style={{ display: 'inline-block', cursor: 'default' }}
                title={describeLevel(lvl as DayActivityMetric['level'])}
              />
            ))}
            <span>More</span>
          </div>
        </div>

        <div className="heatmap-shell">
          <div className="heatmap-weekdays" aria-hidden="true">
            <span>Mon</span>
            <span />
            <span>Wed</span>
            <span />
            <span>Fri</span>
            <span />
            <span />
          </div>
          <div className="heatmap-wrap">
            <div style={{ position: 'relative', height: 18, minWidth: Math.ceil(days.length / 7) * 16 }}>
              {monthMarkers.map((m) => (
                <span
                  key={`${m.label}-${m.colIndex}`}
                  style={{
                    position: 'absolute',
                    left: m.colIndex * 16,
                    fontSize: 11,
                    color: 'var(--muted)',
                    fontWeight: 600
                  }}
                >
                  {m.label}
                </span>
              ))}
            </div>

            <div className="heatmap-grid" role="grid" aria-label="Yearly productivity heatmap">
              {days.map((day) => {
                const isSelected = selectedDay?.date === day.date;
                return (
                  <button
                    key={day.date}
                    type="button"
                    onClick={() => setSelectedDayDate(day.date)}
                    className={`heat-cell heat-${day.level} ${isSelected ? 'selected' : ''}`}
                    title={`${day.date}: ${describeLevel(day.level)}`}
                    aria-label={`${day.date} level ${day.level}`}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {selectedDay && (
          <div
            style={{
              marginTop: 14,
              padding: '12px 14px',
              border: '1px solid var(--border)',
              borderRadius: 8,
              background: 'var(--surface-2)',
              display: 'flex',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 10
            }}
          >
            <div>
              <div className="tabular" style={{ fontWeight: 700, fontSize: 14 }}>
                {selectedDay.date} — {describeLevel(selectedDay.level)}
              </div>
              <div className="tabular" style={{ fontSize: 13, color: 'var(--muted)', marginTop: 3 }}>
                Workouts: {selectedDay.workoutsCount} ({selectedDay.totalSets} sets, {selectedDay.totalVolumeKg} kg volume) | Diet: {selectedDay.calories} kcal, {selectedDay.proteinG}g protein | Water: {(selectedDay.waterMl / 1000).toFixed(2)} L | Creatine: {selectedDay.creatineTaken ? 'Yes' : 'No'}
                {selectedDay.bodyweightKg ? ` | Bodyweight: ${selectedDay.bodyweightKg} kg` : ''}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="diet-grid">
        <div className="panel panel-pad">
          <h2 style={{ fontSize: 17, marginBottom: 12 }}>8-Week Working Sets Trend</h2>
          <svg
            viewBox="0 0 420 150"
            width="100%"
            height="160"
            role="img"
            aria-label="Weekly working sets bar chart"
          >
            {weeklyVolume.map((bucket, idx) => {
              const barH = Math.max(4, Math.round((bucket.sets / maxWeeklySets) * 105));
              const x = 14 + idx * 50;
              const y = 120 - barH;
              return (
                <g key={bucket.label}>
                  <rect
                    x={x}
                    y={y}
                    width={32}
                    height={barH}
                    rx={4}
                    fill={bucket.sets > 0 ? 'var(--accent)' : 'var(--heat-0)'}
                  />
                  <text
                    x={x + 16}
                    y={y - 5}
                    textAnchor="middle"
                    fontSize="10"
                    fill="var(--ink)"
                    fontWeight="700"
                  >
                    {bucket.sets}
                  </text>
                  <text x={x + 16} y={138} textAnchor="middle" fontSize="10" fill="var(--muted)">
                    {bucket.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h2 style={{ fontSize: 17 }}>Completed Sessions ({filteredWorkouts.length})</h2>
          </div>

          {filteredWorkouts.length === 0 ? (
            <div className="panel-pad" style={{ color: 'var(--muted)', fontSize: 14 }}>
              No workouts logged yet for this view. Complete a session on Zein&apos;s Plan or Marwa&apos;s Tab and it will appear here and light up your heatmap.
            </div>
          ) : (
            <div>
              {filteredWorkouts.map((w) => {
                const open = expandedWorkoutId === w.id;
                const owner = getWorkoutOwner(w);
                return (
                  <div key={w.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <div
                      style={{
                        padding: '12px 16px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontWeight: 700, fontSize: 14.5 }}>
                          <span className={`partner-pill ${owner}`}>
                            {owner === 'marwa' && <Heart size={10} />}
                            <span>{owner === 'marwa' ? 'Marwa · Gym' : 'Zein · Home'}</span>
                          </span>
                          <span>
                            {w.dayTitle.replace(/^Marwa ·\s*/, '')}{' '}
                            <span className="tabular" style={{ color: 'var(--muted)', fontWeight: 500 }}>({w.date})</span>
                          </span>
                        </div>
                        <div className="tabular" style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 3 }}>
                          {w.totalSets} sets | {w.totalReps} reps | {w.totalVolumeKg} kg volume | {Math.round(w.durationSeconds / 60)} min
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setExpandedWorkoutId(open ? null : w.id)}
                        >
                          {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                          <span style={{ marginLeft: 4 }}>{open ? 'Hide' : 'Details'}</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          aria-label={`Delete ${w.dayTitle} on ${w.date}`}
                          onClick={() => onDeleteWorkout(w.id)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    {open && (
                      <div style={{ padding: '0 16px 14px', fontSize: 13 }}>
                        {w.notes && (
                          <div style={{ marginBottom: 8, color: 'var(--ink)' }}>
                            <strong>Notes:</strong> {w.notes}
                          </div>
                        )}
                        {w.exercises.map((ex) => (
                          <div key={ex.exerciseId} style={{ marginTop: 6 }}>
                            <strong>{ex.name}:</strong>{' '}
                            <span className="tabular" style={{ color: 'var(--muted)' }}>
                              {ex.sets.map((s) => `${s.loadKg}kg × ${s.reps}`).join(', ')}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
