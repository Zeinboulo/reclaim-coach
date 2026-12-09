import { useCallback, useEffect, useRef, useState } from 'react';
import { Activity, BookOpen, Cloud, Dumbbell, Snowflake, Sun, Utensils } from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import { DietView } from './components/DietView';
import { HistoryView } from './components/HistoryView';
import { RestTimer } from './components/RestTimer';
import { ScienceView } from './components/ScienceView';
import { SyncModal } from './components/SyncModal';
import { WorkoutView } from './components/WorkoutView';
import {
  deleteCloudWorkout,
  fetchCloudState,
  supabase,
  syncMergedStateToCloud,
  upsertDietDay,
  upsertProfile,
  upsertWorkout
} from './lib/supabase';
import { AppState, DietDay, DietMode, MacroTargets, SyncConfig, ThemeMode, WorkoutLog } from './types';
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

const SNOWFLAKES = [
  { left: '6%', size: 5, duration: '14s', delay: '-2s' },
  { left: '14%', size: 7, duration: '18s', delay: '-9s' },
  { left: '22%', size: 4, duration: '13s', delay: '-5s' },
  { left: '31%', size: 6, duration: '16s', delay: '-11s' },
  { left: '39%', size: 5, duration: '15s', delay: '-3s' },
  { left: '48%', size: 7, duration: '19s', delay: '-7s' },
  { left: '57%', size: 4, duration: '14s', delay: '-12s' },
  { left: '65%', size: 6, duration: '17s', delay: '-4s' },
  { left: '74%', size: 5, duration: '15s', delay: '-10s' },
  { left: '83%', size: 7, duration: '18s', delay: '-1s' },
  { left: '91%', size: 4, duration: '13s', delay: '-6s' },
  { left: '96%', size: 6, duration: '16s', delay: '-8s' }
];

export function App() {
  const [tab, setTab] = useState<TabId>('train');
  const [state, setState] = useState<AppState>(() => loadLocalState());
  const stateRef = useRef(state);
  stateRef.current = state;

  const [user, setUser] = useState<User | null>(null);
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

  const syncWithSupabase = useCallback(
    async (userId: string, notify = false) => {
      setSyncing(true);
      setSyncError(null);
      try {
        const remote = await fetchCloudState(userId);
        const merged = mergeStates(stateRef.current, remote);
        const stamped: AppState = { ...merged, updatedAt: new Date().toISOString() };
        setState(stamped);
        saveLocalState(stamped);
        await syncMergedStateToCloud(userId, stamped);
        setSyncConfig((prev) => {
          const nextCfg = { ...prev, lastSyncedAt: new Date().toISOString() };
          saveSyncConfig(nextCfg);
          return nextCfg;
        });
        if (notify) showToast('Synced with Supabase cloud.');
      } catch (err) {
        setSyncError(err instanceof Error ? err.message : 'Supabase sync failed');
      } finally {
        setSyncing(false);
      }
    },
    [showToast]
  );

  // Subscribe to Supabase auth session & sync on sign-in
  useEffect(() => {
    let active = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      const sessionUser = data.session?.user ?? null;
      setUser(sessionUser);
      if (sessionUser) {
        void syncWithSupabase(sessionUser.id, false);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      if (nextUser && (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED')) {
        void syncWithSupabase(nextUser.id, event === 'SIGNED_IN');
      }
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [syncWithSupabase]);

  const persistState = useCallback(
    async (
      updater: (prev: AppState) => AppState,
      cloudOp?: (userId: string, nextState: AppState) => Promise<void>
    ) => {
      const nextSnapshot: AppState = {
        ...updater(stateRef.current),
        updatedAt: new Date().toISOString()
      };
      setState(nextSnapshot);
      saveLocalState(nextSnapshot);

      if (user && cloudOp) {
        try {
          await cloudOp(user.id, nextSnapshot);
          setSyncConfig((prev) => {
            const nextCfg = { ...prev, lastSyncedAt: new Date().toISOString() };
            saveSyncConfig(nextCfg);
            return nextCfg;
          });
          setSyncError(null);
        } catch (err) {
          setSyncError(err instanceof Error ? err.message : 'Cloud write failed');
        }
        return;
      }

      if (syncConfig.mode === 'gist' && syncConfig.gistToken) {
        try {
          const { gistId } = await pushToGist(syncConfig, nextSnapshot);
          const updatedCfg: SyncConfig = { ...syncConfig, gistId, lastSyncedAt: new Date().toISOString() };
          setSyncConfig(updatedCfg);
          saveSyncConfig(updatedCfg);
          setSyncError(null);
        } catch (err) {
          setSyncError(err instanceof Error ? err.message : 'Gist sync failed');
        }
      } else if (syncConfig.mode === 'backend' && syncConfig.backendUrl) {
        try {
          await pushToBackend(syncConfig, nextSnapshot);
          const updatedCfg: SyncConfig = { ...syncConfig, lastSyncedAt: new Date().toISOString() };
          setSyncConfig(updatedCfg);
          saveSyncConfig(updatedCfg);
          setSyncError(null);
        } catch (err) {
          setSyncError(err instanceof Error ? err.message : 'Backend sync failed');
        }
      }
    },
    [user, syncConfig]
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
          const merged = pulled.state ? mergeStates(stateRef.current, pulled.state) : stateRef.current;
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
          const merged = mergeStates(stateRef.current, remote);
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
    [syncConfig, showToast]
  );

  // Pull fallback state on startup if not using Supabase
  useEffect(() => {
    if (!user && syncConfig.mode !== 'local') {
      void runManualSync(syncConfig);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Rest timer countdown tick
  useEffect(() => {
    if (!restRunning || restRemaining <= 0) return;
    const id = window.setInterval(() => {
      setRestRemaining((prev) => (prev <= 1 ? 0 : prev - 1));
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
    void persistState(
      (prev) => ({
        ...prev,
        workouts: [log, ...prev.workouts]
      }),
      (uid) => upsertWorkout(uid, log)
    );
    showToast(`${log.dayTitle} saved (${log.totalSets} sets).`);
    setTab('history');
  };

  const handleDeleteWorkout = (id: string) => {
    void persistState(
      (prev) => ({
        ...prev,
        workouts: prev.workouts.filter((w) => w.id !== id)
      }),
      (uid) => deleteCloudWorkout(uid, id)
    );
    showToast('Session removed from history.');
  };

  const handleUpdateDietDay = (date: string, nextDay: DietDay) => {
    void persistState(
      (prev) => ({
        ...prev,
        dietDays: {
          ...prev.dietDays,
          [date]: nextDay
        }
      }),
      (uid) => upsertDietDay(uid, nextDay)
    );
  };

  const handleTogglePullUpBar = (hasBar: boolean) => {
    void persistState(
      (prev) => ({
        ...prev,
        preferences: { ...prev.preferences, hasPullUpBar: hasBar }
      }),
      (uid, next) => upsertProfile(uid, next.preferences)
    );
  };

  const handleChangeDietMode = (mode: DietMode) => {
    void persistState(
      (prev) => ({
        ...prev,
        preferences: { ...prev.preferences, dietMode: mode }
      }),
      (uid, next) => upsertProfile(uid, next.preferences)
    );
  };

  const handleSaveCustomTargets = (customTargets: MacroTargets | undefined) => {
    void persistState(
      (prev) => ({
        ...prev,
        preferences: { ...prev.preferences, customTargets }
      }),
      (uid, next) => upsertProfile(uid, next.preferences)
    );
    showToast(customTargets ? 'Custom macro targets saved.' : 'Reset to preset macro targets.');
  };

  const handleToggleSound = () => {
    void persistState(
      (prev) => ({
        ...prev,
        preferences: { ...prev.preferences, soundEnabled: !prev.preferences.soundEnabled }
      }),
      (uid, next) => upsertProfile(uid, next.preferences)
    );
  };

  const handleImportState = (imported: AppState) => {
    const merged = mergeStates(stateRef.current, imported);
    void persistState(
      () => merged,
      (uid, next) => syncMergedStateToCloud(uid, next)
    );
    showToast(`Imported ${imported.workouts.length} workout sessions.`);
  };

  const activeTheme: ThemeMode = state.preferences.theme ?? 'christmas';

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', activeTheme);
  }, [activeTheme]);

  const handleToggleTheme = () => {
    const nextTheme: ThemeMode = activeTheme === 'christmas' ? 'classic' : 'christmas';
    void persistState(
      (prev) => ({
        ...prev,
        preferences: { ...prev.preferences, theme: nextTheme }
      }),
      (uid, next) => upsertProfile(uid, next.preferences)
    );
    showToast(nextTheme === 'christmas' ? 'Holiday Winter theme enabled.' : 'Classic Ledger theme enabled.');
  };

  const isCloudConnected = Boolean(user) || syncConfig.mode !== 'local';
  const syncDotClass = syncError ? 'error' : syncing ? 'syncing' : !isCloudConnected ? 'local' : '';
  const syncLabel = user ? 'Cloud synced' : syncConfig.mode !== 'local' ? 'Synced' : 'Sign in to sync';

  return (
    <div className="app-shell" data-theme={activeTheme}>
      {activeTheme === 'christmas' && (
        <div className="snow-layer" aria-hidden="true">
          {SNOWFLAKES.map((flake, i) => (
            <span
              key={i}
              className="snowflake"
              style={{
                left: flake.left,
                width: flake.size,
                height: flake.size,
                animationDuration: flake.duration,
                animationDelay: flake.delay
              }}
            />
          ))}
        </div>
      )}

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
              <div className="brand-name">
                <span>Reclaim</span>
                {activeTheme === 'christmas' && <span className="season-pill">Winter Edition</span>}
              </div>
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
            <button
              type="button"
              className="theme-btn"
              onClick={handleToggleTheme}
              title={activeTheme === 'christmas' ? 'Switch to Classic Ledger theme' : 'Switch to Holiday Winter theme'}
              aria-label="Toggle theme"
            >
              {activeTheme === 'christmas' ? <Snowflake size={15} /> : <Sun size={15} />}
              <span>{activeTheme === 'christmas' ? 'Holiday' : 'Classic'}</span>
            </button>

            <button type="button" className="sync-btn" onClick={() => setSyncOpen(true)}>
              <span className={`sync-dot ${syncDotClass}`} />
              <Cloud size={15} />
              <span>{syncLabel}</span>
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
            customTargets={state.preferences.customTargets}
            onChangeDefaultMode={handleChangeDietMode}
            onSaveCustomTargets={handleSaveCustomTargets}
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
        user={user}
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
        onCloudSyncNow={async () => {
          if (user) await syncWithSupabase(user.id, true);
        }}
        onImportState={handleImportState}
      />

      <nav className="mobile-nav" aria-label="Mobile navigation">
        <button type="button" className={`mobile-nav-tab ${tab === 'train' ? 'active' : ''}`} onClick={() => setTab('train')}>
          <Dumbbell size={18} />
          <span>Train</span>
        </button>
        <button type="button" className={`mobile-nav-tab ${tab === 'diet' ? 'active' : ''}`} onClick={() => setTab('diet')}>
          <Utensils size={18} />
          <span>Diet</span>
        </button>
        <button type="button" className={`mobile-nav-tab ${tab === 'history' ? 'active' : ''}`} onClick={() => setTab('history')}>
          <Activity size={18} />
          <span>History</span>
        </button>
        <button type="button" className={`mobile-nav-tab ${tab === 'science' ? 'active' : ''}`} onClick={() => setTab('science')}>
          <BookOpen size={18} />
          <span>Science</span>
        </button>
      </nav>

      {toast && (
        <div className="toast-banner" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}
export default App;
