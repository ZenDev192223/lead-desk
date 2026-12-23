import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from './helpers.js';

test("leads today comes from the database, not this server's memory",async(context)=>{


    const t = await startTestServer({ clock: () => new Date('2026-12-22T10:00:00+05:30') });
    context.after(() => t.close());

    const insert = t.db.prepare("INSERT INTO leads (name, email, message, created_at) VALUES ('A', 'a@mail.example', 'Hi', ?)");
    insert.run('2026-12-21T18:29:00.000Z');
    insert.run('2026-12-21T18:31:00.000Z');

    const res = await t.request('/api/stats');
    assert.equal(res.body.leadsToday, 1);
    
})