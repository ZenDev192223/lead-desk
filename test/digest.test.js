import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openDb, migrate } from '../server/db.js';
import { runDigest } from '../server/lib/digest.js';

process.env.TZ = 'UTC'; // the timezone Lambda uses by default

test('the summary covers the whole of yesterday in IST',async ()=>{

    const db = openDb(':memory:');
    migrate(db);
    const insert = db.prepare("INSERT INTO leads (name, email, message, created_at) VALUES (?, 'a@mail.example', 'Hi', ?)");
    insert.run('day before', '2026-12-20T18:29:00.000Z');
    insert.run('just after midnight', '2026-12-20T18:31:00.000Z');
    insert.run('late night', '2026-12-21T18:29:00.000Z');
    insert.run('today', '2026-12-21T18:31:00.000Z');

    const mailer = { send: async () => {} };
    const result = await runDigest(db, mailer, new Date('2026-12-22T09:00:00+05:30'));
    
    assert.deepEqual(result.leads.map((lead) => lead.name), ['just after midnight', 'late night']);
})