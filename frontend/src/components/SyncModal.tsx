import { useEffect, useState } from 'react';
import { Cloud, Download, KeyRound, LogOut, Mail, RefreshCw, Upload, X } from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import { getRedirectUrl, supabase } from '../lib/supabase';
import { AppState, SyncConfig } from '../types';

interface SyncModalProps {
  open: boolean;
  recoveryMode?: boolean;
  user: User | null;
  config: SyncConfig;
  state: AppState;
  syncing: boolean;
  syncError: string | null;
  onClose: () => void;
  onClearRecovery: () => void;
  onAuthSuccess: (user: User) => Promise<void>;
  onSaveConfig: (next: SyncConfig) => void;
  onSyncNow: (overrideConfig?: SyncConfig) => Promise<void>;
  onCloudSyncNow: () => Promise<void>;
  onImportState: (imported: AppState) => void;
}

function formatAuthError(err: unknown): string {
  const rawMsg = err instanceof Error ? err.message : 'Authentication failed.';
  if (/rate limit|too many requests|over_email_send_rate_limit/i.test(rawMsg)) {
    return "Supabase's free built-in email sender allows 2 emails/hour. Wait a bit or sign in directly with your existing email & password.";
  }
  if (/invalid login credentials/i.test(rawMsg)) {
    return 'Incorrect email or password. If you forgot the password you used during sign-up, use Reset password or set a new one in Supabase Dashboard → Authentication → Users.';
  }
  if (/email not confirmed/i.test(rawMsg)) {
    return 'Email not confirmed yet — check your inbox (and Spam) for the Supabase confirmation email.';
  }
  if (/redirect_to|not allowed/i.test(rawMsg)) {
    return 'Redirect URL not allowed yet — add https://zeinboulo.github.io/reclaim-coach/ under Supabase Dashboard → Authentication → URL Configuration → Redirect URLs.';
  }
  return rawMsg;
}

export function SyncModal({
  open,
  recoveryMode = false,
  user,
  config,
  state,
  syncing,
  syncError,
  onClose,
  onClearRecovery,
  onAuthSuccess,
  onSaveConfig,
  onSyncNow,
  onCloudSyncNow,
  onImportState
}: SyncModalProps) {
  const [draft, setDraft] = useState<SyncConfig>(config);
  const [email, setEmail] = useState('zein1312004@gmail.com');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [authMode, setAuthMode] = useState<'signin' | 'signup' | 'reset'>('signin');
  const [authBusy, setAuthBusy] = useState(false);
  const [authMessage, setAuthMessage] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);

  useEffect(() => {
    if (recoveryMode) {
      setAuthError(null);
      setAuthMessage('Enter a new password for your account below.');
    }
  }, [recoveryMode]);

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

  const handleSetNewPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setAuthError('Password must be at least 6 characters.');
      return;
    }
    setAuthBusy(true);
    setAuthError(null);
    setAuthMessage(null);
    try {
      const { data, error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      setNewPassword('');
      onClearRecovery();
      if (data.user) {
        await onAuthSuccess(data.user);
      }
      setAuthMessage('Password updated and synced with Supabase.');
      onClose();
    } catch (err) {
      setAuthError(formatAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSupabaseAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail) return;
    setAuthBusy(true);
    setAuthError(null);
    setAuthMessage(null);

    try {
      const redirectTo = getRedirectUrl();

      if (authMode === 'reset') {
        const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, { redirectTo });
        if (error) throw error;
        setAuthMessage(
          `Password reset link requested for ${cleanEmail}. Check Inbox & Spam (note: https://zeinboulo.github.io/reclaim-coach/ must be in Supabase Redirect URLs for emails to link back here).`
        );
        return;
      }

      if (authMode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: { emailRedirectTo: redirectTo }
        });
        if (error) throw error;

        // Supabase returns empty identities array when email is already registered & confirmed (sends 0 emails)
        if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
          setAuthMode('signin');
          setAuthError(
            'An account for this email already exists and is confirmed. Sign in with your password below (no email needed), or use Reset password.'
          );
          return;
        }

        if (data.session && data.user) {
          await onAuthSuccess(data.user);
          onClose();
        } else {
          setAuthMessage(
            `Account created for ${cleanEmail}. Click the confirmation link in your email, then return here and click Sign in.`
          );
        }
        return;
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password
      });
      if (error) throw error;
      if (!data.user) throw new Error('Sign in completed without user session.');
      setPassword('');
      await onAuthSuccess(data.user);
      onClose();
    } catch (err) {
      setAuthError(formatAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleMagicLink = async () => {
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setAuthError('Enter your email address first.');
      return;
    }
    setAuthBusy(true);
    setAuthError(null);
    setAuthMessage(null);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: cleanEmail,
        options: { emailRedirectTo: getRedirectUrl() }
      });
      if (error) throw error;
      setAuthMessage(`One-click sign-in link sent to ${cleanEmail}. Check Inbox & Spam.`);
    } catch (err) {
      setAuthError(formatAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthBusy(true);
    setAuthError(null);
    setAuthMessage(null);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setAuthMessage('Signed out. Local history remains preserved on this device.');
    } catch (err) {
      setAuthError(formatAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleConnectAndSync = async (e: React.FormEvent) => {
    e.preventDefault();
    onSaveConfig(draft);
    await onSyncNow(draft);
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Cloud Account & History Backup">
      <div className="modal-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h2 style={{ fontSize: 20 }}>Cloud Sync & History Backup</h2>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              if (recoveryMode) onClearRecovery();
              onClose();
            }}
            aria-label="Close sync dialog"
          >
            <X size={18} />
          </button>
        </div>

        <p style={{ margin: '0 0 14px', fontSize: 13.5, color: 'var(--muted)' }}>
          Workouts, rest logs, and macros save locally right away. Sign in with your Supabase account to sync automatically across your phone and laptop.
        </p>

        <div
          style={{
            border: '1px solid var(--border-strong)',
            borderRadius: 10,
            padding: 15,
            marginBottom: 14,
            background: 'var(--bg)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, gap: 8, flexWrap: 'wrap' }}>
            <div style={{ fontWeight: 700, fontSize: 15 }}>
              {recoveryMode ? 'Set New Password' : 'Supabase Cloud Account'}
            </div>
            {user && !recoveryMode && <span className="day-card-badge done">Connected</span>}
          </div>

          {recoveryMode ? (
            <form onSubmit={handleSetNewPassword} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="field">
                <label htmlFor="new-password">New password (6+ characters)</label>
                <input
                  id="new-password"
                  type="password"
                  required
                  minLength={6}
                  className="input"
                  placeholder="Enter your new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="submit" className="btn btn-primary" disabled={authBusy}>
                  <KeyRound size={15} />
                  <span>{authBusy ? 'Saving...' : 'Save new password'}</span>
                </button>
                <button type="button" className="btn btn-secondary" onClick={onClearRecovery}>
                  Cancel
                </button>
              </div>
            </form>
          ) : user ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontSize: 13.5 }}>
                Signed in as <strong>{user.email}</strong>
              </div>
              {config.lastSyncedAt && (
                <div className="tabular" style={{ fontSize: 12.5, color: 'var(--muted)' }}>
                  Last synced: {new Date(config.lastSyncedAt).toLocaleString()}
                </div>
              )}
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-primary btn-sm" disabled={syncing} onClick={() => void onCloudSyncNow()}>
                  <RefreshCw size={14} />
                  <span>{syncing ? 'Syncing...' : 'Sync now'}</span>
                </button>
                <button type="button" className="btn btn-secondary btn-sm" disabled={authBusy} onClick={() => void handleSignOut()}>
                  <LogOut size={14} />
                  <span>Sign out</span>
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSupabaseAuth} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={`btn btn-sm ${authMode === 'signin' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => {
                    setAuthMode('signin');
                    setAuthError(null);
                    setAuthMessage(null);
                  }}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${authMode === 'signup' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => {
                    setAuthMode('signup');
                    setAuthError(null);
                    setAuthMessage(null);
                  }}
                >
                  Create account
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${authMode === 'reset' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => {
                    setAuthMode('reset');
                    setAuthError(null);
                    setAuthMessage(null);
                  }}
                >
                  <KeyRound size={13} />
                  <span>Reset password</span>
                </button>
              </div>

              <div className="field">
                <label htmlFor="supabase-email">Email</label>
                <input
                  id="supabase-email"
                  type="email"
                  required
                  className="input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              {authMode !== 'reset' && (
                <div className="field">
                  <label htmlFor="supabase-password">Password (6+ characters)</label>
                  <input
                    id="supabase-password"
                    type="password"
                    required
                    minLength={6}
                    className="input"
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              )}

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button type="submit" className="btn btn-primary" disabled={authBusy} style={{ flex: 1 }}>
                  <Cloud size={15} />
                  <span>
                    {authBusy
                      ? 'Please wait...'
                      : authMode === 'reset'
                        ? 'Send reset email'
                        : authMode === 'signup'
                          ? 'Create cloud account'
                          : 'Sign in & sync'}
                  </span>
                </button>
                <button type="button" className="btn btn-secondary" disabled={authBusy} onClick={() => void handleMagicLink()}>
                  <Mail size={15} />
                  <span>Email link</span>
                </button>
              </div>
            </form>
          )}

          {authMessage && (
            <div style={{ marginTop: 10, padding: '9px 11px', borderRadius: 7, background: 'var(--done-bg)', border: '1px solid var(--done-border)', color: 'var(--ink)', fontSize: 13 }}>
              {authMessage}
            </div>
          )}

          {(authError || syncError) && (
            <div style={{ marginTop: 10, padding: '9px 11px', borderRadius: 7, background: 'var(--danger-soft)', color: 'var(--danger)', fontSize: 13 }}>
              {authError || syncError}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleExport}>
            <Download size={14} />
            <span>Export JSON backup</span>
          </button>

          <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
            <Upload size={14} />
            <span>Import JSON backup</span>
            <input type="file" accept="application/json" onChange={handleImport} style={{ display: 'none' }} />
          </label>

          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowAdvanced((v) => !v)}>
            {showAdvanced ? 'Hide advanced sync' : 'Advanced (Gist / Self-hosted API)'}
          </button>
        </div>

        {showAdvanced && (
          <form onSubmit={handleConnectAndSync} style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
            <div className="field">
              <label htmlFor="sync-mode">Fallback sync mode (when signed out of Supabase)</label>
              <select
                id="sync-mode"
                className="input"
                value={draft.mode}
                onChange={(e) => setDraft({ ...draft, mode: e.target.value as SyncConfig['mode'] })}
              >
                <option value="local">Local browser only (offline-first)</option>
                <option value="gist">Private GitHub Gist sync</option>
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
                  <label htmlFor="gist-id">Existing Gist ID (optional)</label>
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

            <button type="submit" className="btn btn-secondary btn-sm" disabled={syncing}>
              <Cloud size={14} />
              <span>Save fallback sync</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
