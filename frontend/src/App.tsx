import { useCallback, useEffect, useState } from 'react';
import { Activity, BookOpen, Cloud, Dumbbell, Utensils } from 'lucide-react';
import { DietView } from './components/DietView';
import { HistoryView } from './components/HistoryView';
import { RestTimer } from './components/RestTimer';
import { ScienceView } from './components/ScienceView';
import { SyncModal } from './components/SyncModal';
import { WorkoutView } from './components/WorkoutView';
import { AppState, DietDay, DietMode, SyncConfig, WorkoutLog } from './types';
import {
  loadLocalState,
  loadSyncConfig,
  mergeStates,
  pullFromBackend,
  pullFromGist,
  pushToBackend,
  pushToGist,
  saveLocalState,
  saveSyncConfig
} from './utils/storage';

type TabId = 'train' | 'diet' | 'history' | 'science';

export function App() {
  const [tab, setTab] = useState<TabId>('train');
  const [state, setState] = useState<AppState>(() => loadLocalState());
  const [syncConfig, setSyncConfig] = useState<SyncConfig>(() => loadSyncConfig());
  const [syncOpen, setSyncOpen] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Rest timer state
  const [restTotal, setRestTotal] = useState(90);
  const [restRemaining, setRestRemaining] = useState(0);
  const [restRunning, setRestRunning] = useState(false);
  const [restExercise, setRestExercise] = useState('Rest');

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  }, []);

  const persistState = useCallback(
    async (updater: (prev: AppState) => AppState, cfg: SyncConfig = syncConfig) => {
      let nextSnapshot!: AppState;
      setState((prev) => {
        nextSnapshot = {
          ...updater(prev),
          updatedAt: new Date().toISOString()
        };
        saveLocalState(nextSnapshot);
        return nextSnapshot;
      });

      if (cfg.mode === 'gist' && cfg.gistToken) {
        try {
          const { gistId } = await pushToGist(cfg, nextSnapshot);
          const updatedCfg: SyncConfig = { ...cfg, gistId, lastSyncedAt: new Date().toISOString() };
          setSyncConfig(updatedCfg);
          saveSyncConfig(updatedCfg);
          setSyncError(null);
        } catch (err) {
          setSyncError(err instanceof Error ? err.message : 'Gist sync failed');
        }
      } else if (cfg.mode === 'backend' && cfg.backendUrl) {
        try {
          await pushToBackend(cfg, nextSnapshot);
          const updatedCfg: SyncConfig = { ...cfg, lastSyncedAt: new Date().toISOString() };
          setSyncConfig(updatedCfg);
          saveSyncConfig(updatedCfg);
          setSyncError(null);
        } catch (err) {
          setSyncError(err instanceof Error ? err.message : 'Backend sync failed');
        }
      }
    },
    [syncConfig]
  );

  const runManualSync = useCallback(
    async (overrideConfig?: SyncConfig) => {
      const cfg = overrideConfig ?? syncConfig;
      if (cfg.mode === 'local') {
        setSyncError(null);
        showToast('Saved to local browser storage.');
        return;
      }

      setSyncing(true);
      setSyncError(null);
      try {
        if (cfg.mode === 'gist') {
          const pulled = await pullFromGist(cfg);
          const merged = pulled.state ? mergeStates(state, pulled.state) : state;
          const stamped: AppState = { ...merged, updatedAt: new Date().toISOString() };
          setState(stamped);
          saveLocalState(stamped);
          const { gistId } = await pushToGist({ ...cfg, gistId: pulled.gistId || cfg.gistId }, stamped);
          const nextCfg: SyncConfig = { ...cfg, gistId, lastSyncedAt: new Date().toISOString() };
          setSyncConfig(nextCfg);
          saveSyncConfig(nextCfg);
          showToast('Synced with Private GitHub Gist.');
        } else if (cfg.mode === 'backend') {
          const remote = await pullFromBackend(cfg);
          const merged = mergeStates(state, remote);
          const saved = await pushToBackend(cfg, merged);
          setState(saved);
          saveLocalState(saved);
          const nextCfg: SyncConfig = { ...cfg, lastSyncedAt: new Date().toISOString() };
          setSyncConfig(nextCfg);
          saveSyncConfig(nextCfg);
          showToast('Synced with REST backend.');
        }
      } catch (err) {
        setSyncError(err instanceof Error ? err.message : 'Sync failed');
      } finally {
        setSyncing(false);
      }
    },
    [state, syncConfig, showToast]
  );

  // Pull latest cloud state on startup if configured
  useEffect(() => {
    if (syncConfig.mode !== 'local') {
      void runManualSync(syncConfig);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Rest timer countdown tick
  useEffect(() => {
    if (!restRunning || restRemaining <= 0) return;
    const id = window.setInterval(() => {
      setRestRemaining((prev) => {
        if (prev <= 1) {
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [restRunning, restRemaining]);

  const handleStartRest = (seconds: number, exerciseName: string) => {
    setRestTotal(seconds);
    setRestRemaining(seconds);
    setRestExercise(exerciseName);
    setRestRunning(true);
  };

  const handleSaveWorkout = (log: WorkoutLog) => {
    void persistState((prev) => ({
      ...prev,
      workouts: [log, ...prev.workouts]
    }));
    showToast(`${log.dayTitle} saved (${log.totalSets} sets).`);
    setTab('history');
  };

  const handleDeleteWorkout = (id: string) => {
    void persistState((prev) => ({
      ...prev,
      workouts: prev.workouts.filter((w) => w.id !== id)
    }));
    showToast('Session removed from history.');
  };

  const handleUpdateDietDay = (date: string, nextDay: DietDay) => {
    void persistState((prev) => ({
      ...prev,
      dietDays: {
        ...prev.dietDays,
        [date]: nextDay
      }
    }));
  };

  const handleTogglePullUpBar = (hasBar: boolean) => {
    void persistState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, hasPullUpBar: hasBar }
    }));
  };

  const handleChangeDietMode = (mode: DietMode) => {
    void persistState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, dietMode: mode }
    }));
  };

  const handleToggleSound = () => {
    void persistState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, soundEnabled: !prev.preferences.soundEnabled }
    }));
  };

  const handleImportState = (imported: AppState) => {
    const merged = mergeStates(state, imported);
    void persistState(() => merged);
    showToast(`Imported ${imported.workouts.length} workout sessions.`);
  };

  const syncDotClass = syncError ? 'error' : syncing ? 'syncing' : syncConfig.mode === 'local' ? 'local' : '';

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <div className="brand-mark" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </div>
            <div>
              <div className="brand-name">Reclaim</div>
              <div className="brand-sub">178 cm / 75 kg Home Hypertrophy Ledger</div>
            </div>
          </div>

          <nav className="nav-tabs" aria-label="Main sections">
            <button type="button" className={`nav-tab ${tab === 'train' ? 'active' : ''}`} onClick={() => setTab('train')}>
              <Dumbbell size={15} />
              <span>Train</span>
            </button>
            <button type="button" className={`nav-tab ${tab === 'diet' ? 'active' : ''}`} onClick={() => setTab('diet')}>
              <Utensils size={15} />
              <span>Diet</span>
            </button>
            <button type="button" className={`nav-tab ${tab === 'history' ? 'active' : ''}`} onClick={() => setTab('history')}>
              <Activity size={15} />
              <span>History</span>
            </button>
            <button type="button" className={`nav-tab ${tab === 'science' ? 'active' : ''}`} onClick={() => setTab('science')}>
              <BookOpen size={15} />
              <span>Science</span>
            </button>
          </nav>

          <div className="topbar-actions">
            <button type="button" className="sync-btn" onClick={() => setSyncOpen(true)}>
              <span className={`sync-dot ${syncDotClass}`} />
              <Cloud size={15} />
              <span>{syncConfig.mode === 'local' ? 'Backup & Sync' : 'Synced'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="main-container">
        {tab === 'train' && (
          <WorkoutView
            hasPullUpBar={state.preferences.hasPullUpBar}
            onTogglePullUpBar={handleTogglePullUpBar}
            workouts={state.workouts}
            onSaveWorkout={handleSaveWorkout}
            onStartRest={handleStartRest}
          />
        )}

        {tab === 'diet' && (
          <DietView
            dietDays={state.dietDays}
            defaultMode={state.preferences.dietMode}
            onChangeDefaultMode={handleChangeDietMode}
            onUpdateDietDay={handleUpdateDietDay}
          />
        )}

        {tab === 'history' && (
          <HistoryView state={state} onDeleteWorkout={handleDeleteWorkout} />
        )}

        {tab === 'science' && <ScienceView />}
      </main>

      <RestTimer
        totalSeconds={restTotal}
        remainingSeconds={restRemaining}
        running={restRunning}
        exerciseName={restExercise}
        soundEnabled={state.preferences.soundEnabled}
        onToggleSound={handleToggleSound}
        onToggleRun={() => setRestRunning((r) => !r)}
        onAdjust={(delta) => setRestRemaining((r) => Math.max(0, r + delta))}
        onStartPreset={handleStartRest}
        onSkip={() => {
          setRestRunning(false);
          setRestRemaining(0);
        }}
      />

      <SyncModal
        open={syncOpen}
        config={syncConfig}
        state={state}
        syncing={syncing}
        syncError={syncError}
        onClose={() => setSyncOpen(false)}
        onSaveConfig={(next) => {
          setSyncConfig(next);
          saveSyncConfig(next);
        }}
        onSyncNow={runManualSync}
        onImportState={handleImportState}
      />

      {toast && (
        <div className="toast-banner" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}
export default App;
