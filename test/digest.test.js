import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openDb, migrate } from '../server/db.js';
import { runDigest } from '../server/lib/digest.js';

// Production (AWS Lambda) runs in UTC, so test in UTC even on an IST laptop.
process.env.TZ = 'UTC';

test('summary includes a lead received just after midnight IST', async () => {
  const db = openDb(':memory:');
  migrate(db);
  // 00:30 IST on 9 March = 19:00 UTC on 8 March
  db.prepare('INSERT INTO leads (name, email, message, created_at) VALUES (?, ?, ?, ?)')
    .run('Night Lead', 'night@mail.example', 'Hi', '2026-03-08T19:00:00.000Z');

  // The scheduler runs at 9:00 AM IST on 10 March
  const result = await runDigest(db, { send: async () => {} }, new Date('2026-03-10T03:30:00.000Z'));

  assert.equal(result.date, '2026-03-09');
  assert.equal(result.count, 1);
});