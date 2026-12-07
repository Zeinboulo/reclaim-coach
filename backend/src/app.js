import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { DietDaySchema, FullStateSchema, WorkoutLogSchema } from './schema.js';
import { buildHeatmapSummary } from './heatmap.js';

export function createApp(repo, options = {}) {
  const app = express();
  const syncKey = options.syncKey ?? process.env.SYNC_API_KEY ?? '';

  app.use(helmet());
  app.use(cors({
    origin: options.corsOrigin ?? process.env.CORS_ORIGIN ?? '*'
  }));
  app.use(express.json({ limit: '2mb' }));

  const limiter = rateLimit({
    windowMs: 60 * 1000,
    max: 120,
    standardHeaders: true,
    legacyHeaders: false
  });
  app.use('/api/', limiter);

  function requireSyncAuth(req, res, next) {
    if (!syncKey) return next();
    const provided = req.get('X-Sync-Key') || req.get('Authorization')?.replace(/^Bearer\s+/i, '') || '';
    if (provided !== syncKey) {
      return res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Valid X-Sync-Key header is required.'
        }
      });
    }
    return next();
  }

  app.get('/api/v1/health', (_req, res) => {
    const state = repo.getState();
    res.json({
      status: 'ok',
      service: 'reclaim-coach-backend',
      updatedAt: state.updatedAt,
      workoutsCount: state.workouts.length
    });
  });

  app.get('/api/v1/state', requireSyncAuth, (_req, res) => {
    res.json(repo.getState());
  });

  app.put('/api/v1/state', requireSyncAuth, (req, res, next) => {
    const parsed = FullStateSchema.safeParse(req.body);
    if (!parsed.success) {
      return next({ status: 400, code: 'VALIDATION_ERROR', message: 'Invalid state payload', details: parsed.error.flatten() });
    }
    const current = repo.getState();
    const force = req.query.force === 'true';
    if (!force && req.body.expectedUpdatedAt && req.body.expectedUpdatedAt !== current.updatedAt) {
      return res.status(409).json({
        error: {
          code: 'SYNC_CONFLICT',
          message: 'Remote state was updated more recently.',
          details: { serverUpdatedAt: current.updatedAt }
        }
      });
    }
    const saved = repo.saveState({
      ...parsed.data,
      updatedAt: new Date().toISOString()
    });
    return res.json(saved);
  });

  app.get('/api/v1/workouts', requireSyncAuth, (_req, res) => {
    const state = repo.getState();
    res.json({ items: state.workouts, total: state.workouts.length });
  });

  app.post('/api/v1/workouts', requireSyncAuth, (req, res, next) => {
    const parsed = WorkoutLogSchema.safeParse(req.body);
    if (!parsed.success) {
      return next({ status: 400, code: 'VALIDATION_ERROR', message: 'Invalid workout log', details: parsed.error.flatten() });
    }
    const state = repo.getState();
    const existsIdx = state.workouts.findIndex((w) => w.id === parsed.data.id);
    const entry = {
      ...parsed.data,
      createdAt: parsed.data.createdAt || new Date().toISOString()
    };
    if (existsIdx >= 0) {
      state.workouts[existsIdx] = entry;
    } else {
      state.workouts.unshift(entry);
    }
    const saved = repo.saveState({ ...state, updatedAt: new Date().toISOString() });
    return res.status(existsIdx >= 0 ? 200 : 201).json({ workout: entry, updatedAt: saved.updatedAt });
  });

  app.delete('/api/v1/workouts/:id', requireSyncAuth, (req, res) => {
    const state = repo.getState();
    const before = state.workouts.length;
    state.workouts = state.workouts.filter((w) => w.id !== req.params.id);
    if (state.workouts.length === before) {
      return res.status(404).json({
        error: { code: 'NOT_FOUND', message: `Workout ${req.params.id} not found.` }
      });
    }
    const saved = repo.saveState({ ...state, updatedAt: new Date().toISOString() });
    return res.json({ deletedId: req.params.id, updatedAt: saved.updatedAt });
  });

  app.get('/api/v1/diet/:date', requireSyncAuth, (req, res) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(req.params.date)) {
      return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Date must be YYYY-MM-DD.' } });
    }
    const state = repo.getState();
    const day = state.dietDays[req.params.date] || null;
    return res.json({ date: req.params.date, dietDay: day });
  });

  app.put('/api/v1/diet/:date', requireSyncAuth, (req, res, next) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(req.params.date)) {
      return next({ status: 400, code: 'VALIDATION_ERROR', message: 'Date must be YYYY-MM-DD.' });
    }
    const parsed = DietDaySchema.safeParse({ ...req.body, date: req.params.date });
    if (!parsed.success) {
      return next({ status: 400, code: 'VALIDATION_ERROR', message: 'Invalid diet day payload', details: parsed.error.flatten() });
    }
    const state = repo.getState();
    state.dietDays[req.params.date] = parsed.data;
    const saved = repo.saveState({ ...state, updatedAt: new Date().toISOString() });
    return res.json({ dietDay: parsed.data, updatedAt: saved.updatedAt });
  });

  app.get('/api/v1/history/heatmap', requireSyncAuth, (req, res) => {
    const state = repo.getState();
    const daysCount = Math.min(Math.max(Number(req.query.days) || 365, 7), 365);
    const summary = buildHeatmapSummary(state, new Date(), daysCount);
    res.json(summary);
  });

  app.use((_req, res) => {
    res.status(404).json({
      error: { code: 'NOT_FOUND', message: 'Endpoint not found.' }
    });
  });

  app.use((err, _req, res, _next) => {
    const status = err.status || 500;
    res.status(status).json({
      error: {
        code: err.code || 'INTERNAL_ERROR',
        message: err.message || 'Unexpected server error.',
        ...(err.details ? { details: err.details } : {})
      }
    });
  });

  return app;
}
