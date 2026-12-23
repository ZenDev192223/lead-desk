import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, addUser } from './helpers.js';

test('a sales manager cannot see or change accounts leads', async (context) => {
    const t = await startTestServer();
    context.after(() => t.close());
    addUser(t.db, { id: 1, role: 'manager', team: 'sales' });
    t.db.exec("INSERT INTO leads (id, name, email, message, team) VALUES (1, 'S', 's@mail.example', 'Hi', 'sales')");
    t.db.exec("INSERT INTO leads (id, name, email, message, team) VALUES (2, 'A', 'a@mail.example', 'Hi', 'accounts')");

    const list = await t.request('/api/leads', { userId: 1 });
    assert.deepEqual(list.body.map((lead) => lead.id), [1]);

    const detail = await t.request('/api/leads/2', { userId: 1 });
    assert.equal(detail.status, 404);

    const note = await t.request('/api/leads/2/notes', { method: 'POST', userId: 1, body: { text: 'x' } });
    assert.equal(note.status, 404);
});