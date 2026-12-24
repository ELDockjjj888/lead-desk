import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, addUser } from './helpers.js';

test('sales manager cannot see or change accounts leads', async (ctx) => {
  const t = await startTestServer();
  ctx.after(() => t.close());

  addUser(t.db, { id: 2, role: 'manager', team: 'sales' });
  const { lastInsertRowid } = t.db
    .prepare('INSERT INTO leads (name, email, message, team) VALUES (?, ?, ?, ?)')
    .run('Acc Lead', 'acc@mail.example', 'Hi', 'accounts');
  const id = Number(lastInsertRowid);

  const list = await t.request('/api/leads', { userId: 2 });
  assert.equal(list.body.length, 0);

  const detail = await t.request(`/api/leads/${id}`, { userId: 2 });
  assert.equal(detail.status, 404);

  const note = await t.request(`/api/leads/${id}/notes`, { method: 'POST', userId: 2, body: { text: 'x' } });
  assert.equal(note.status, 404);
});