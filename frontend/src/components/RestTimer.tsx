import { useEffect, useRef } from 'react';
import { Bell, BellOff, Pause, Play, RotateCcw, SkipForward } from 'lucide-react';

interface RestTimerProps {
  totalSeconds: number;
  remainingSeconds: number;
  running: boolean;
  exerciseName: string;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onToggleRun: () => void;
  onAdjust: (deltaSeconds: number) => void;
  onStartPreset: (seconds: number, label: string) => void;
  onSkip: () => void;
}

export function formatTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function playCompletionChime(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [587.33, 880];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.14);
      gain.gain.setValueAtTime(0.001, ctx.currentTime + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.16, ctx.currentTime + idx * 0.14 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.14 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.14);
      osc.stop(ctx.currentTime + idx * 0.14 + 0.36);
    });
  } catch {
    // Audio playback blocked or unavailable
  }
}

export function RestTimer({
  totalSeconds,
  remainingSeconds,
  running,
  exerciseName,
  soundEnabled,
  onToggleSound,
  onToggleRun,
  onAdjust,
  onStartPreset,
  onSkip
}: RestTimerProps) {
  const prevRemainingRef = useRef(remainingSeconds);

  useEffect(() => {
    if (prevRemainingRef.current > 0 && remainingSeconds === 0 && running) {
      if (soundEnabled) playCompletionChime();
    }
    prevRemainingRef.current = remainingSeconds;
  }, [remainingSeconds, running, soundEnabled]);

  useEffect(() => {
    if (running && remainingSeconds > 0) {
      document.title = `${formatTime(remainingSeconds)} Rest — Reclaim`;
    } else {
      document.title = 'Reclaim — Home Hypertrophy & Nutrition Tracker';
    }
    return () => {
      document.title = 'Reclaim — Home Hypertrophy & Nutrition Tracker';
    };
  }, [running, remainingSeconds]);

  const progressRatio =
    totalSeconds > 0 ? Math.min(1, Math.max(0, (totalSeconds - remainingSeconds) / totalSeconds)) : 0;
  const active = running || remainingSeconds > 0;
  const isComplete = running && remainingSeconds === 0;

  const radius = 16;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progressRatio);

  return (
    <aside className={`rest-dock ${isComplete ? 'is-complete' : ''}`} aria-label="Rest timer">
      <div className="rest-dock-top">
        <div className="rest-readout">
          <svg className="rest-ring" width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
            <circle cx="20" cy="20" r={radius} fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="3.5" />
            <circle
              className="rest-ring-circle"
              cx="20"
              cy="20"
              r={radius}
              fill="none"
              stroke="#4ade80"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={active ? dashOffset : circumference}
            />
          </svg>
          <div>
            <div className="rest-label">
              {active
                ? remainingSeconds === 0
                  ? 'Rest complete — next set ready'
                  : `Rest timer (${exerciseName})`
                : 'Quick rest timer'}
            </div>
            <div className="rest-time tabular">{formatTime(remainingSeconds)}</div>
          </div>
        </div>

        <div className="rest-controls">
          {active ? (
            <>
              <button type="button" className="rest-btn" onClick={() => onAdjust(-15)}>
                -15s
              </button>
              <button type="button" className="rest-btn primary" onClick={onToggleRun}>
                {running ? <Pause size={14} /> : <Play size={14} />}
                <span style={{ marginLeft: 4 }}>{running ? 'Pause' : 'Resume'}</span>
              </button>
              <button type="button" className="rest-btn" onClick={() => onAdjust(15)}>
                +15s
              </button>
              <button
                type="button"
                className="rest-btn"
                onClick={() => onStartPreset(totalSeconds || 90, exerciseName)}
                title="Restart timer"
              >
                <RotateCcw size={14} />
              </button>
              <button type="button" className="rest-btn" onClick={onSkip}>
                <SkipForward size={14} />
                <span style={{ marginLeft: 4 }}>Skip</span>
              </button>
            </>
          ) : (
            <>
              {[60, 90, 120, 150].map((sec) => (
                <button
                  key={sec}
                  type="button"
                  className="rest-btn tabular"
                  onClick={() => onStartPreset(sec, 'Manual rest')}
                >
                  {sec}s
                </button>
              ))}
            </>
          )}
          <button
            type="button"
            className="rest-btn"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute rest chime' : 'Enable rest chime'}
            title={soundEnabled ? 'Sound on' : 'Sound muted'}
          >
            {soundEnabled ? <Bell size={14} /> : <BellOff size={14} />}
          </button>
        </div>
      </div>

      {active && (
        <div className="rest-progress-track">
          <div className="rest-progress-fill" style={{ transform: `scaleX(${progressRatio})` }} />
        </div>
      )}
    </aside>
  );
}
