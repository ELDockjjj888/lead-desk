import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openDb, migrate } from '../server/db.js';
import { createApp } from '../server/app.js';

test('every copy of the API shows the same "leads today" count', async () => {
  const db = openDb(':memory:');
  migrate(db);
  const mailer = { send: async () => {} };
  const listen = () => new Promise((resolve) => {
    const server = createApp({ db, mailer }).listen(0, () => resolve(server));
  });
  const [a, b] = [await listen(), await listen()];
  const url = (server, path) => `http://127.0.0.1:${server.address().port}${path}`;

  await fetch(url(a, '/api/leads'), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name: 'A', email: 'a@mail.example', message: 'Hi' }),
  });
  const stats = await (await fetch(url(b, '/api/stats'))).json();
  a.close();
  b.close();

  assert.equal(stats.leadsToday, 1);
});