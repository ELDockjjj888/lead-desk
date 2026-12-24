import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, addUser } from './helpers.js';

test('lead list does not run extra queries for each lead', async (ctx) => {
  const t = await startTestServer();
  ctx.after(() => t.close());

  addUser(t.db, { id: 1, role: 'admin', team: 'sales' });
  const insert = t.db.prepare('INSERT INTO leads (name, email, message, owner_id) VALUES (?, ?, ?, ?)');
  for (let i = 0; i < 20; i++) insert.run(`Lead ${i}`, 'a@mail.example', 'Hi', 1);

  // Count the queries made during the request
  let queries = 0;
  const prepare = t.db.prepare.bind(t.db);
  t.db.prepare = (sql) => {
    queries += 1;
    return prepare(sql);
  };

  const res = await t.request('/api/leads', { userId: 1 });

  assert.equal(res.body.length, 20);
  assert.equal(res.body[0].owner_name, 'User 1');
  assert.equal(res.body[0].notes_count, 0);
  assert.ok(queries <= 2, `ran ${queries} queries`);
});