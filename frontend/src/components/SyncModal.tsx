import { useState } from 'react';
import { Cloud, Download, RefreshCw, Upload, X } from 'lucide-react';
import { AppState, SyncConfig } from '../types';

interface SyncModalProps {
  open: boolean;
  config: SyncConfig;
  state: AppState;
  syncing: boolean;
  syncError: string | null;
  onClose: () => void;
  onSaveConfig: (next: SyncConfig) => void;
  onSyncNow: (overrideConfig?: SyncConfig) => Promise<void>;
  onImportState: (imported: AppState) => void;
}

export function SyncModal({
  open,
  config,
  state,
  syncing,
  syncError,
  onClose,
  onSaveConfig,
  onSyncNow,
  onImportState
}: SyncModalProps) {
  const [draft, setDraft] = useState<SyncConfig>(config);

  if (!open) return null;

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reclaim-history-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as AppState;
      if (!parsed || !Array.isArray(parsed.workouts)) {
        window.alert('Invalid Reclaim backup file.');
        return;
      }
      onImportState(parsed);
      onClose();
    } catch {
      window.alert('Could not read JSON backup file.');
    }
  };

  const handleConnectAndSync = async (e: React.FormEvent) => {
    e.preventDefault();
    onSaveConfig(draft);
    await onSyncNow(draft);
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="History Backup & Cross-Device Sync">
      <div className="modal-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h2 style={{ fontSize: 20 }}>Preserve & Sync History Anywhere</h2>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Close sync dialog">
            <X size={18} />
          </button>
        </div>

        <p style={{ margin: '0 0 14px', fontSize: 13.5, color: 'var(--muted)' }}>
          Your workouts, diet logs, and streaks always save immediately on this device. To carry your history seamlessly between phone and laptop, connect a private GitHub Gist (zero server setup) or your own REST backend.
        </p>

        <form onSubmit={handleConnectAndSync} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="field">
            <label htmlFor="sync-mode">Storage & sync mode</label>
            <select
              id="sync-mode"
              className="input"
              value={draft.mode}
              onChange={(e) => setDraft({ ...draft, mode: e.target.value as SyncConfig['mode'] })}
            >
              <option value="local">Local browser only (offline-first)</option>
              <option value="gist">Private GitHub Gist sync (recommended for any device)</option>
              <option value="backend">Self-hosted REST API backend (/api/v1/state)</option>
            </select>
          </div>

          {draft.mode === 'gist' && (
            <>
              <div className="field">
                <label htmlFor="gist-token">GitHub Personal Access Token (with gist scope)</label>
                <input
                  id="gist-token"
                  type="password"
                  className="input"
                  placeholder="ghp_... or github_pat_..."
                  value={draft.gistToken || ''}
                  onChange={(e) => setDraft({ ...draft, gistToken: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="gist-id">Existing Gist ID (optional — auto-created/detected if blank)</label>
                <input
                  id="gist-id"
                  className="input tabular"
                  placeholder="Leave blank on first setup"
                  value={draft.gistId || ''}
                  onChange={(e) => setDraft({ ...draft, gistId: e.target.value })}
                />
              </div>
            </>
          )}

          {draft.mode === 'backend' && (
            <>
              <div className="field">
                <label htmlFor="backend-url">Backend API base URL</label>
                <input
                  id="backend-url"
                  className="input"
                  placeholder="https://your-reclaim-api.onrender.com"
                  value={draft.backendUrl || ''}
                  onChange={(e) => setDraft({ ...draft, backendUrl: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="backend-key">Sync API Key (X-Sync-Key, if enabled)</label>
                <input
                  id="backend-key"
                  type="password"
                  className="input"
                  placeholder="Optional secret key"
                  value={draft.backendKey || ''}
                  onChange={(e) => setDraft({ ...draft, backendKey: e.target.value })}
                />
              </div>
            </>
          )}

          {syncError && (
            <div style={{ padding: '9px 12px', borderRadius: 7, background: 'var(--danger-soft)', color: 'var(--danger)', fontSize: 13 }}>
              {syncError}
            </div>
          )}

          {config.lastSyncedAt && (
            <div className="tabular" style={{ fontSize: 12.5, color: 'var(--muted)' }}>
              Last synced: {new Date(config.lastSyncedAt).toLocaleString()}
            </div>
          )}

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
            <button type="submit" className="btn btn-primary" disabled={syncing}>
              {syncing ? <RefreshCw size={15} /> : <Cloud size={15} />}
              <span>{draft.mode === 'local' ? 'Save mode' : syncing ? 'Syncing...' : 'Save & sync now'}</span>
            </button>

            <button type="button" className="btn btn-secondary" onClick={handleExport}>
              <Download size={15} />
              <span>Export JSON backup</span>
            </button>

            <label className="btn btn-secondary" style={{ cursor: 'pointer' }}>
              <Upload size={15} />
              <span>Import backup</span>
              <input type="file" accept="application/json" onChange={handleImport} style={{ display: 'none' }} />
            </label>
          </div>
        </form>
      </div>
    </div>
  );
}
