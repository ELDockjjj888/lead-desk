import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, copyFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openDb, migrate } from '../server/db.js';
import { addUser } from './helpers.js';

test('old notes keep their text after migrating', (ctx) => {
  // A folder with only the migrations from before the change
  const dir = mkdtempSync(join(tmpdir(), 'lead-desk-'));
  ctx.after(() => rmSync(dir, { recursive: true, force: true }));
  for (const file of ['001_init.sql', '002_notes.sql']) {
    copyFileSync(join('server/migrations', file), join(dir, file));
  }

  const db = openDb(':memory:');
  migrate(db, dir);
  addUser(db, { id: 1, role: 'admin', team: 'sales' });
  db.prepare('INSERT INTO leads (id, name, email, message) VALUES (1, ?, ?, ?)').run('A', 'a@mail.example', 'Hi');
  db.prepare('INSERT INTO notes (lead_id, author_id, body) VALUES (1, 1, ?)').run('Old note');

  migrate(db);

  assert.equal(db.prepare('SELECT content FROM notes').get().content, 'Old note');
});