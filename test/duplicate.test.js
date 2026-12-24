import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from './helpers.js';

test('tapping Send twice saves one lead and sends one email', async (ctx) => {
  const t = await startTestServer();
  ctx.after(() => t.close());

  const body = { name: 'A', email: 'a@mail.example', message: 'Hi', submission_id: 'abc-123' };
  const send = () => t.request('/api/leads', { method: 'POST', body });
  const [first, second] = await Promise.all([send(), send()]);

  assert.equal(t.db.prepare('SELECT COUNT(*) AS n FROM leads').get().n, 1);
  assert.equal(t.db.prepare('SELECT COUNT(*) AS n FROM outbox').get().n, 1);
  assert.equal(first.body.id, second.body.id);
});
