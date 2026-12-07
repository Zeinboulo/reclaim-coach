import test from 'node:test';
import assert from 'node:assert/strict';
import { StateRepository } from '../src/db.js';
import { createApp } from '../src/app.js';

function startTestServer(options = {}) {
  const repo = new StateRepository(':memory:');
  const app = createApp(repo, options);
  return new Promise((resolve) => {
    const server = app.listen(0, () => {
      const addr = server.address();
      resolve({
        baseUrl: `http://127.0.0.1:${addr.port}`,
        close: () =>
          new Promise((done) => {
            server.close(() => {
              repo.close();
              done();
            });
          })
      });
    });
  });
}

test('GET /api/v1/health returns service ok', async () => {
  const ctx = await startTestServer();
  try {
    const res = await fetch(`${ctx.baseUrl}/api/v1/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, 'ok');
    assert.equal(body.workoutsCount, 0);
  } finally {
    await ctx.close();
  }
});

test('Workout CRUD + Diet logging + Heatmap scoring work end-to-end', async () => {
  const ctx = await startTestServer();
  try {
    const today = new Date().toISOString().slice(0, 10);

    // 1. Log a workout
    const workoutRes = await fetch(`${ctx.baseUrl}/api/v1/workouts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: 'w-test-1',
        date: today,
        dayId: 'upper-a',
        dayTitle: 'Upper A',
        durationSeconds: 2400,
        totalSets: 18,
        totalReps: 210,
        totalVolumeKg: 4200,
        exercises: [
          {
            exerciseId: 'pull-ups',
            name: 'Wide-Grip Pull-Ups',
            sets: [{ setNumber: 1, loadKg: 75, reps: 10, completed: true }]
          }
        ]
      })
    });
    assert.equal(workoutRes.status, 201);

    // 2. Log diet day hitting protein/calorie target + creatine
    const dietRes = await fetch(`${ctx.baseUrl}/api/v1/diet/${today}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        date: today,
        mode: 'regain',
        waterMl: 3000,
        creatineTaken: true,
        bodyweightKg: 75.2,
        meals: [
          { id: 'm1', name: 'Oats & Eggs', calories: 850, proteinG: 48, carbsG: 110, fatG: 22, eaten: true },
          { id: 'm2', name: 'Chicken & Rice', calories: 1050, proteinG: 62, carbsG: 140, fatG: 20, eaten: true },
          { id: 'm3', name: 'Greek Yogurt & Beef Bowl', calories: 950, proteinG: 50, carbsG: 110, fatG: 25, eaten: true }
        ]
      })
    });
    assert.equal(dietRes.status, 200);

    // 3. Check heatmap gives today level 4 & streak >= 1
    const heatRes = await fetch(`${ctx.baseUrl}/api/v1/history/heatmap?days=30`);
    assert.equal(heatRes.status, 200);
    const heat = await heatRes.json();
    const todayCell = heat.days.find((d) => d.date === today);
    assert.ok(todayCell);
    assert.equal(todayCell.level, 4);
    assert.equal(heat.stats.totalWorkouts, 1);
    assert.equal(heat.stats.currentStreak, 1);

    // 4. Delete workout
    const delRes = await fetch(`${ctx.baseUrl}/api/v1/workouts/w-test-1`, { method: 'DELETE' });
    assert.equal(delRes.status, 200);

    const listRes = await fetch(`${ctx.baseUrl}/api/v1/workouts`);
    const list = await listRes.json();
    assert.equal(list.total, 0);
  } finally {
    await ctx.close();
  }
});

test('Validation errors return 400 and optional X-Sync-Key rejects unauthorized requests', async () => {
  const ctx = await startTestServer({ syncKey: 'secret-123' });
  try {
    const unauth = await fetch(`${ctx.baseUrl}/api/v1/state`);
    assert.equal(unauth.status, 401);

    const invalid = await fetch(`${ctx.baseUrl}/api/v1/workouts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Sync-Key': 'secret-123'
      },
      body: JSON.stringify({ id: '', dayId: 'invalid-day' })
    });
    assert.equal(invalid.status, 400);
    const errBody = await invalid.json();
    assert.equal(errBody.error.code, 'VALIDATION_ERROR');
  } finally {
    await ctx.close();
  }
});
