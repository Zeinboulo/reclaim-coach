import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';

export function createDefaultState() {
  return {
    version: 1,
    updatedAt: new Date(0).toISOString(),
    preferences: {
      hasPullUpBar: true,
      dietMode: 'regain',
      soundEnabled: true
    },
    workouts: [],
    dietDays: {}
  };
}

export class StateRepository {
  constructor(dbPath) {
    if (dbPath !== ':memory:') {
      fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    }
    this.db = new DatabaseSync(dbPath);
    this.db.exec(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS app_state (
        id TEXT PRIMARY KEY,
        updated_at TEXT NOT NULL,
        payload TEXT NOT NULL
      );
    `);
    this.ensureInitialized();
  }

  ensureInitialized() {
    const row = this.db.prepare('SELECT id FROM app_state WHERE id = ?').get('primary');
    if (!row) {
      const initial = createDefaultState();
      this.db
        .prepare('INSERT INTO app_state (id, updated_at, payload) VALUES (?, ?, ?)')
        .run('primary', initial.updatedAt, JSON.stringify(initial));
    }
  }

  getState() {
    const row = this.db.prepare('SELECT payload FROM app_state WHERE id = ?').get('primary');
    if (!row) return createDefaultState();
    return JSON.parse(row.payload);
  }

  saveState(nextState) {
    const stamped = {
      ...nextState,
      updatedAt: nextState.updatedAt || new Date().toISOString()
    };
    this.db
      .prepare(`
        INSERT INTO app_state (id, updated_at, payload)
        VALUES (?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          updated_at = excluded.updated_at,
          payload = excluded.payload
      `)
      .run('primary', stamped.updatedAt, JSON.stringify(stamped));
    return stamped;
  }

  close() {
    this.db.close();
  }
}
