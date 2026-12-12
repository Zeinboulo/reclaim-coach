import { useCallback, useEffect, useRef, useState } from 'react';
import { Activity, BookOpen, Cloud, Dumbbell, Heart, Home, Moon, Snowflake, Sparkles, Sun, Utensils } from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import { DietView } from './components/DietView';
import { HistoryView } from './components/HistoryView';
import { MarwaView } from './components/MarwaView';
import { RestTimer } from './components/RestTimer';
import { ScienceView } from './components/ScienceView';
import { SyncModal } from './components/SyncModal';
import { TodayView } from './components/TodayView';
import { WorkoutView } from './components/WorkoutView';
import { getMarwaDayForCurrentWeekday } from './data/marwaProgram';
import { getDayForCurrentWeekday } from './data/program';
import {
  deleteCloudWorkout,
  fetchCloudState,
  supabase,
  syncMergedStateToCloud,
  upsertDietDay,
  upsertProfile,
  upsertWorkout
} from './lib/supabase';
import { AppState, DietDay, DietMode, MacroTargets, SyncConfig, ThemeMode, WorkoutDayId, WorkoutLog } from './types';
import {
  loadLocalState,
  loadSyncConfig,
  mergeStates,
  normalizeTheme,
  pullFromBackend,
  pullFromGist,
  pushToBackend,
  pushToGist,
  saveLocalState,
  saveSyncConfig
} from './utils/storage';

type TabId = 'today' | 'workout' | 'marwa' | 'diet' | 'history' | 'science';

const LOVE_EMBERS = [
  { left: '8%', size: 8, duration: '14s', delay: '-2s' },
  { left: '19%', size: 10, duration: '18s', delay: '-7s' },
  { left: '30%', size: 7, duration: '15s', delay: '-11s' },
  { left: '42%', size: 9, duration: '19s', delay: '-4s' },
  { left: '54%', size: 8, duration: '16s', delay: '-9s' },
  { left: '66%', size: 11, duration: '20s', delay: '-3s' },
  { left: '78%', size: 7, duration: '15s', delay: '-12s' },
  { left: '89%', size: 9, duration: '17s', delay: '-6s' }
];

const SNOWFLAKES = [
  { left: '6%', size: 5, duration: '15s', delay: '-2s' },
  { left: '14%', size: 6, duration: '19s', delay: '-9s' },
  { left: '22%', size: 4, duration: '14s', delay: '-5s' },
  { left: '31%', size: 5, duration: '17s', delay: '-11s' },
  { left: '39%', size: 4, duration: '15s', delay: '-3s' },
  { left: '48%', size: 6, duration: '20s', delay: '-7s' },
  { left: '57%', size: 4, duration: '14s', delay: '-12s' },
  { left: '65%', size: 6, duration: '18s', delay: '-4s' },
  { left: '74%', size: 5, duration: '16s', delay: '-10s' },
  { left: '83%', size: 6, duration: '19s', delay: '-1s' },
  { left: '91%', size: 4, duration: '13s', delay: '-6s' },
  { left: '96%', size: 5, duration: '16s', delay: '-8s' }
];

export function App() {
  const [tab, setTab] = useState<TabId>('today');
  const [selectedDayId, setSelectedDayId] = useState<WorkoutDayId>(() => getDayForCurrentWeekday());
  const [marwaDayId, setMarwaDayId] = useState<WorkoutDayId>(() => getMarwaDayForCurrentWeekday());
  const [state, setState] = useState<AppState>(() => loadLocalState());
  const stateRef = useRef(state);
  stateRef.current = state;

  const [user, setUser] = useState<User | null>(null);
  const [syncConfig, setSyncConfig] = useState<SyncConfig>(() => loadSyncConfig());
  const [syncOpen, setSyncOpen] = useState(false);
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const lastPullRef = useRef<number>(0);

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
      lastPullRef.current = Date.now();
      setSyncing(true);
      setSyncError(null);
      try {
        const remote = await fetchCloudState(userId);
        const merged = mergeStates(stateRef.current, remote);
        const stamped: AppState = {
          ...merged,
          updatedAt: merged.updatedAt || new Date().toISOString()
        };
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
        const msg = err instanceof Error ? err.message : 'Supabase sync failed';
        setSyncError(msg);
        if (notify) showToast(`Cloud sync error: ${msg}`);
      } finally {
        setSyncing(false);
      }
    },
    [showToast]
  );

  // Auto-pull latest workouts/diet whenever user returns to the phone/PWA tab or regains connection
  useEffect(() => {
    const maybePull = () => {
      if (document.visibilityState === 'hidden') return;
      if (Date.now() - lastPullRef.current < 5000) return;
      void supabase.auth.getSession().then(({ data }) => {
        const sessionUser = data.session?.user;
        if (sessionUser) {
          setUser(sessionUser);
          void syncWithSupabase(sessionUser.id, false);
        }
      });
    };

    window.addEventListener('focus', maybePull);
    window.addEventListener('online', maybePull);
    document.addEventListener('visibilitychange', maybePull);
    return () => {
      window.removeEventListener('focus', maybePull);
      window.removeEventListener('online', maybePull);
      document.removeEventListener('visibilitychange', maybePull);
    };
  }, [syncWithSupabase]);

  const handleSelectTab = (nextTab: TabId) => {
    setTab(nextTab);
    if ((nextTab === 'today' || nextTab === 'history' || nextTab === 'diet' || nextTab === 'marwa') && Date.now() - lastPullRef.current >= 5000) {
      void supabase.auth.getSession().then(({ data }) => {
        const sessionUser = data.session?.user;
        if (sessionUser) {
          setUser(sessionUser);
          void syncWithSupabase(sessionUser.id, false);
        }
      });
    }
  };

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
      if (event === 'PASSWORD_RECOVERY') {
        setRecoveryMode(true);
        setSyncOpen(true);
        return;
      }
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
    ): Promise<{ synced: boolean; signedIn: boolean; error?: string }> => {
      const nextSnapshot: AppState = {
        ...updater(stateRef.current),
        updatedAt: new Date().toISOString()
      };
      setState(nextSnapshot);
      saveLocalState(nextSnapshot);

      let activeUser = user;
      if (!activeUser) {
        const { data } = await supabase.auth.getSession();
        if (data.session?.user) {
          activeUser = data.session.user;
          setUser(activeUser);
        }
      }

      if (activeUser && cloudOp) {
        try {
          await cloudOp(activeUser.id, nextSnapshot);
          setSyncConfig((prev) => {
            const nextCfg = { ...prev, lastSyncedAt: new Date().toISOString() };
            saveSyncConfig(nextCfg);
            return nextCfg;
          });
          setSyncError(null);
          return { synced: true, signedIn: true };
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Cloud write failed';
          setSyncError(msg);
          return { synced: false, signedIn: true, error: msg };
        }
      }

      if (syncConfig.mode === 'gist' && syncConfig.gistToken) {
        try {
          const { gistId } = await pushToGist(syncConfig, nextSnapshot);
          const updatedCfg: SyncConfig = { ...syncConfig, gistId, lastSyncedAt: new Date().toISOString() };
          setSyncConfig(updatedCfg);
          saveSyncConfig(updatedCfg);
          setSyncError(null);
          return { synced: true, signedIn: true };
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Gist sync failed';
          setSyncError(msg);
          return { synced: false, signedIn: true, error: msg };
        }
      } else if (syncConfig.mode === 'backend' && syncConfig.backendUrl) {
        try {
          await pushToBackend(syncConfig, nextSnapshot);
          const updatedCfg: SyncConfig = { ...syncConfig, lastSyncedAt: new Date().toISOString() };
          setSyncConfig(updatedCfg);
          saveSyncConfig(updatedCfg);
          setSyncError(null);
          return { synced: true, signedIn: true };
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Backend sync failed';
          setSyncError(msg);
          return { synced: false, signedIn: true, error: msg };
        }
      }

      return { synced: false, signedIn: false };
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

  useEffect(() => {
    if (!user && syncConfig.mode !== 'local') {
      void runManualSync(syncConfig);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!restRunning || restRemaining <= 0) return;
    const id = window.setInterval(() => {
      setRestRemaining((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [restRunning, restRemaining]);

  const activeTheme: ThemeMode = normalizeTheme(state.preferences.theme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', activeTheme);
  }, [activeTheme]);

  const handleSetTheme = (nextTheme: ThemeMode) => {
    void persistState(
      (prev) => ({
        ...prev,
        preferences: { ...prev.preferences, theme: nextTheme }
      }),
      (uid, next) => upsertProfile(uid, next.preferences)
    );
    const label =
      nextTheme === 'love'
        ? 'Love Cozy theme'
        : nextTheme === 'winter'
          ? 'Christmas Winter Night theme'
          : nextTheme === 'obsidian'
            ? 'Obsidian Dark theme'
            : 'Daylight Ledger theme';
    showToast(`${label} enabled.`);
  };

  const handleCycleTheme = () => {
    const order: ThemeMode[] = ['love', 'winter', 'obsidian', 'daylight'];
    const next = order[(order.indexOf(activeTheme) + 1) % order.length];
    handleSetTheme(next);
  };

  const handleStartRest = (seconds: number, exerciseName: string) => {
    setRestTotal(seconds);
    setRestRemaining(seconds);
    setRestExercise(exerciseName);
    setRestRunning(true);
  };

  const handleStartDay = (dayId: WorkoutDayId) => {
    setSelectedDayId(dayId);
    setTab('workout');
  };

  const handleStartMarwaDay = (dayId: WorkoutDayId) => {
    setMarwaDayId(dayId);
    setTab('marwa');
  };

  const handleSaveWorkout = async (log: WorkoutLog) => {
    const res = await persistState(
      (prev) => ({
        ...prev,
        workouts: [log, ...prev.workouts]
      }),
      (uid) => upsertWorkout(uid, log)
    );
    if (res.synced) {
      showToast(`${log.dayTitle} logged & synced to cloud.`);
    } else if (res.error) {
      showToast(`Saved locally — cloud sync error: ${res.error}`);
    } else {
      showToast(`${log.dayTitle} saved on this device only. Sign in to sync.`);
    }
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

  const isCloudConnected = Boolean(user) || syncConfig.mode !== 'local';
  const syncDotClass = syncError ? 'error' : syncing ? 'syncing' : !isCloudConnected ? 'local' : '';
  const syncLabel = user ? user.email || 'Cloud synced' : syncConfig.mode !== 'local' ? 'Synced' : 'Sign in to sync';

  const navItems: Array<{ id: TabId; label: string; mobileLabel: string; badge?: string; Icon: typeof Home }> = [
    { id: 'today', label: 'Today', mobileLabel: 'Today', Icon: Home },
    { id: 'workout', label: "Zein's Plan", mobileLabel: 'Zein', badge: 'Home', Icon: Dumbbell },
    { id: 'marwa', label: "Marwa's Tab", mobileLabel: 'Marwa', badge: 'Gym', Icon: Sparkles },
    { id: 'diet', label: 'Diet', mobileLabel: 'Diet', Icon: Utensils },
    { id: 'history', label: 'History', mobileLabel: 'History', badge: state.workouts.length ? String(state.workouts.length) : undefined, Icon: Activity },
    { id: 'science', label: 'Coach', mobileLabel: 'Coach', Icon: BookOpen }
  ];

  return (
    <div className="studio-shell" data-theme={activeTheme}>
      {activeTheme === 'love' && (
        <div className="love-layer" aria-hidden="true">
          {LOVE_EMBERS.map((ember, i) => (
            <span
              key={i}
              className="love-ember"
              style={{
                left: ember.left,
                width: ember.size,
                height: ember.size,
                animationDuration: ember.duration,
                animationDelay: ember.delay
              }}
            />
          ))}
        </div>
      )}

      {activeTheme === 'winter' && (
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

      {/* Desktop Left Sidebar */}
      <aside className="sidebar" aria-label="Workspace navigation">
        <div>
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
                {activeTheme === 'love' && <span className="season-pill">Cozy ♥</span>}
                {activeTheme === 'winter' && <span className="season-pill">Winter</span>}
              </div>
              <div className="brand-sub">Zein &amp; Marwa Studio</div>
            </div>
          </div>

          <nav className="side-nav" aria-label="Main sections">
            {navItems.map(({ id, label, badge, Icon }) => (
              <button
                key={id}
                type="button"
                className={`side-nav-btn ${tab === id ? 'active' : ''}`}
                onClick={() => handleSelectTab(id)}
              >
                <span className="side-nav-btn-left">
                  <Icon size={16} />
                  <span>{label}</span>
                </span>
                {badge && <span className="side-badge tabular">{badge}</span>}
              </button>
            ))}
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="theme-switcher" role="group" aria-label="Theme mode">
            <button
              type="button"
              className={`theme-pill ${activeTheme === 'love' ? 'active' : ''}`}
              onClick={() => handleSetTheme('love')}
            >
              <Heart size={12} />
              <span>Love</span>
            </button>
            <button
              type="button"
              className={`theme-pill ${activeTheme === 'winter' ? 'active' : ''}`}
              onClick={() => handleSetTheme('winter')}
            >
              <Snowflake size={12} />
              <span>Winter</span>
            </button>
            <button
              type="button"
              className={`theme-pill ${activeTheme === 'obsidian' ? 'active' : ''}`}
              onClick={() => handleSetTheme('obsidian')}
            >
              <Moon size={12} />
              <span>Dark</span>
            </button>
            <button
              type="button"
              className={`theme-pill ${activeTheme === 'daylight' ? 'active' : ''}`}
              onClick={() => handleSetTheme('daylight')}
            >
              <Sun size={12} />
              <span>Light</span>
            </button>
          </div>

          <button type="button" className="sync-btn" onClick={() => setSyncOpen(true)}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, overflow: 'hidden' }}>
              <span className={`sync-dot ${syncDotClass}`} />
              <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{syncLabel}</span>
            </span>
            <Cloud size={15} style={{ flexShrink: 0 }} />
          </button>
        </div>
      </aside>

      {/* Mobile Compact Header */}
      <header className="mobile-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <div className="brand-mark" style={{ width: 28, height: 28, padding: 5 }} aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </div>
          <div className="brand-name" style={{ fontSize: 17 }}>
            <span>Reclaim</span>
            {activeTheme === 'love' && <span className="season-pill">Cozy ♥</span>}
            {activeTheme === 'winter' && <span className="season-pill">Winter</span>}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleCycleTheme} aria-label="Cycle theme">
            {activeTheme === 'love' ? (
              <Heart size={14} />
            ) : activeTheme === 'winter' ? (
              <Snowflake size={14} />
            ) : activeTheme === 'obsidian' ? (
              <Moon size={14} />
            ) : (
              <Sun size={14} />
            )}
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setSyncOpen(true)}>
            <span className={`sync-dot ${syncDotClass}`} />
            <span>{user ? 'Synced' : 'Sign in'}</span>
          </button>
        </div>
      </header>

      <main className="workspace-main">
        <div className="workspace-inner">
          {tab === 'today' && (
            <TodayView
              state={state}
              theme={activeTheme}
              onStartDay={handleStartDay}
              onStartMarwaDay={handleStartMarwaDay}
              onGoToTab={handleSelectTab}
            />
          )}

          {tab === 'workout' && (
            <WorkoutView
              selectedDayId={selectedDayId}
              onSelectDay={setSelectedDayId}
              hasPullUpBar={state.preferences.hasPullUpBar}
              onTogglePullUpBar={handleTogglePullUpBar}
              workouts={state.workouts}
              onSaveWorkout={handleSaveWorkout}
              onStartRest={handleStartRest}
            />
          )}

          {tab === 'marwa' && (
            <MarwaView
              selectedDayId={marwaDayId}
              onSelectDay={setMarwaDayId}
              workouts={state.workouts}
              onSaveWorkout={handleSaveWorkout}
              onStartRest={handleStartRest}
              onGoToHistory={() => handleSelectTab('history')}
              isSignedIn={Boolean(user)}
              syncing={syncing}
              onRefreshSync={async () => {
                if (user) await syncWithSupabase(user.id, true);
              }}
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
            <HistoryView
              state={state}
              isSignedIn={Boolean(user)}
              syncing={syncing}
              onRefreshSync={async () => {
                if (user) await syncWithSupabase(user.id, true);
              }}
              onDeleteWorkout={handleDeleteWorkout}
            />
          )}

          {tab === 'science' && <ScienceView />}
        </div>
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

      <nav className="mobile-nav" aria-label="Mobile navigation">
        {navItems.map(({ id, mobileLabel, Icon }) => (
          <button
            key={id}
            type="button"
            className={`mobile-nav-tab ${tab === id ? 'active' : ''}`}
            onClick={() => handleSelectTab(id)}
          >
            <Icon size={17} />
            <span>{mobileLabel}</span>
          </button>
        ))}
      </nav>

      <SyncModal
        open={syncOpen}
        recoveryMode={recoveryMode}
        user={user}
        config={syncConfig}
        state={state}
        syncing={syncing}
        syncError={syncError}
        onClose={() => setSyncOpen(false)}
        onClearRecovery={() => setRecoveryMode(false)}
        onAuthSuccess={async (authedUser) => {
          setUser(authedUser);
          await syncWithSupabase(authedUser.id, true);
        }}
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

      {toast && (
        <div className="toast-banner" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}
export default App;
