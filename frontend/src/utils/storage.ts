import { AppState, AthleteOwner, SyncConfig, ThemeMode, WorkoutLog } from '../types';

const STATE_KEY = 'reclaim_coach_state_v1';
const SYNC_KEY = 'reclaim_coach_sync_v1';
const GIST_FILENAME = 'reclaim-coach-history.json';

export function normalizeTheme(raw?: string | null): ThemeMode {
  if (raw === 'love' || raw === 'christmas') return 'love';
  if (raw === 'obsidian') return 'obsidian';
  if (raw === 'daylight' || raw === 'classic') return 'daylight';
  return 'winter';
}

export function toCloudTheme(theme?: ThemeMode): string {
  const normalized = normalizeTheme(theme);
  return normalized === 'love' ? 'christmas' : normalized;
}

export function getWorkoutOwner(workout: WorkoutLog): AthleteOwner {
  return workout.id.startsWith('marwa-') || workout.dayTitle.startsWith('Marwa') ? 'marwa' : 'zein';
}

export function createInitialState(): AppState {
  return {
    version: 1,
    updatedAt: new Date(0).toISOString(),
    preferences: {
      hasPullUpBar: true,
      dietMode: 'regain',
      soundEnabled: true,
      theme: 'love'
    },
    workouts: [],
    dietDays: {}
  };
}

export function loadLocalState(): AppState {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed || typeof parsed !== 'object') return createInitialState();
    return {
      ...createInitialState(),
      ...parsed,
      preferences: {
        ...createInitialState().preferences,
        ...(parsed.preferences || {}),
        theme: normalizeTheme(parsed.preferences?.theme)
      },
      workouts: Array.isArray(parsed.workouts) ? parsed.workouts : [],
      dietDays: parsed.dietDays && typeof parsed.dietDays === 'object' ? parsed.dietDays : {}
    };
  } catch {
    return createInitialState();
  }
}

export function saveLocalState(state: AppState): void {
  localStorage.setItem(STATE_KEY, JSON.stringify(state));
}

export function loadSyncConfig(): SyncConfig {
  try {
    const raw = localStorage.getItem(SYNC_KEY);
    if (!raw) return { mode: 'local' };
    return JSON.parse(raw) as SyncConfig;
  } catch {
    return { mode: 'local' };
  }
}

export function saveSyncConfig(config: SyncConfig): void {
  localStorage.setItem(SYNC_KEY, JSON.stringify(config));
}

function scoreDietDay(day: AppState['dietDays'][string] | undefined): number {
  if (!day) return -1;
  const eatenCount = (day.meals || []).filter((m) => m.eaten).length;
  return (
    eatenCount * 10 +
    (day.creatineTaken ? 5 : 0) +
    (day.waterMl > 0 ? 2 : 0) +
    (day.bodyweightKg !== null ? 2 : 0) +
    (day.meals?.length || 0) * 0.1
  );
}

export function mergeStates(localState: AppState, remoteState: AppState): AppState {
  const workoutMap = new Map<string, AppState['workouts'][number]>();
  for (const w of remoteState.workouts || []) workoutMap.set(w.id, w);
  for (const w of localState.workouts || []) workoutMap.set(w.id, w);

  const mergedWorkouts = Array.from(workoutMap.values()).sort((a, b) =>
    b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)
  );

  const localNewer = localState.updatedAt >= remoteState.updatedAt;
  const allDates = new Set([
    ...Object.keys(remoteState.dietDays || {}),
    ...Object.keys(localState.dietDays || {})
  ]);
  const mergedDiet: AppState['dietDays'] = {};
  for (const date of allDates) {
    const l = localState.dietDays?.[date];
    const r = remoteState.dietDays?.[date];
    if (l && !r) {
      mergedDiet[date] = l;
    } else if (r && !l) {
      mergedDiet[date] = r;
    } else if (l && r) {
      const lScore = scoreDietDay(l);
      const rScore = scoreDietDay(r);
      if (lScore !== rScore) {
        mergedDiet[date] = lScore > rScore ? l : r;
      } else {
        mergedDiet[date] = localNewer ? l : r;
      }
    }
  }

  return {
    version: 1,
    updatedAt: localNewer ? localState.updatedAt : remoteState.updatedAt,
    preferences: localNewer ? localState.preferences : remoteState.preferences,
    workouts: mergedWorkouts,
    dietDays: mergedDiet
  };
}

export async function pullFromGist(config: SyncConfig): Promise<{ state: AppState | null; gistId: string }> {
  if (!config.gistToken) throw new Error('GitHub token is required for Gist sync.');
  const headers = {
    Authorization: `Bearer ${config.gistToken}`,
    Accept: 'application/vnd.github+json'
  };

  let gistId = config.gistId?.trim() || '';
  if (!gistId) {
    const listRes = await fetch('https://api.github.com/gists?per_page=30', { headers });
    if (!listRes.ok) throw new Error(`GitHub Gists error (${listRes.status})`);
    const gists = (await listRes.json()) as Array<{ id: string; files: Record<string, unknown> }>;
    const existing = gists.find((g) => Boolean(g.files && g.files[GIST_FILENAME]));
    if (existing) {
      gistId = existing.id;
    }
  }

  if (!gistId) {
    return { state: null, gistId: '' };
  }

  const res = await fetch(`https://api.github.com/gists/${gistId}`, { headers });
  if (!res.ok) throw new Error(`Could not fetch Gist (${res.status})`);
  const gist = (await res.json()) as { id: string; files: Record<string, { content?: string }> };
  const file = gist.files?.[GIST_FILENAME];
  if (!file?.content) return { state: null, gistId: gist.id };
  const remoteState = JSON.parse(file.content) as AppState;
  return { state: remoteState, gistId: gist.id };
}

export async function pushToGist(config: SyncConfig, state: AppState): Promise<{ gistId: string }> {
  if (!config.gistToken) throw new Error('GitHub token is required for Gist sync.');
  const headers = {
    Authorization: `Bearer ${config.gistToken}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json'
  };

  const payload = {
    description: 'Reclaim Home Hypertrophy Coach — Workout & Diet History',
    public: false,
    files: {
      [GIST_FILENAME]: {
        content: JSON.stringify(state, null, 2)
      }
    }
  };

  if (config.gistId?.trim()) {
    const res = await fetch(`https://api.github.com/gists/${config.gistId.trim()}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error(`Failed updating Gist (${res.status})`);
    const updated = (await res.json()) as { id: string };
    return { gistId: updated.id };
  }

  const createRes = await fetch('https://api.github.com/gists', {
    method: 'POST',
    headers,
    body: JSON.stringify(payload)
  });
  if (!createRes.ok) throw new Error(`Failed creating private Gist (${createRes.status})`);
  const created = (await createRes.json()) as { id: string };
  return { gistId: created.id };
}

export async function pullFromBackend(config: SyncConfig): Promise<AppState> {
  if (!config.backendUrl) throw new Error('Backend URL is required.');
  const base = config.backendUrl.replace(/\/+$/, '');
  const headers: Record<string, string> = {};
  if (config.backendKey) headers['X-Sync-Key'] = config.backendKey;
  const res = await fetch(`${base}/api/v1/state`, { headers });
  if (!res.ok) throw new Error(`Backend fetch failed (${res.status})`);
  return (await res.json()) as AppState;
}

export async function pushToBackend(config: SyncConfig, state: AppState): Promise<AppState> {
  if (!config.backendUrl) throw new Error('Backend URL is required.');
  const base = config.backendUrl.replace(/\/+$/, '');
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (config.backendKey) headers['X-Sync-Key'] = config.backendKey;
  const res = await fetch(`${base}/api/v1/state?force=true`, {
    method: 'PUT',
    headers,
    body: JSON.stringify(state)
  });
  if (!res.ok) throw new Error(`Backend save failed (${res.status})`);
  return (await res.json()) as AppState;
}
