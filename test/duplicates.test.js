import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from './helpers.js';

test('sending the same submission twice makes one lead and one email', async (context) => {
  const t = await startTestServer();
  context.after(() => t.close());
  const body = { name: 'A', email: 'a@mail.example', message: 'Hi', submission_id: 'abc' };
  const send = () => t.request('/api/leads', { method: 'POST', body });

  const [first, second] = await Promise.all([send(), send()]); // like a double tap

  assert.deepEqual([first.status, second.status].sort(), [200, 201]);
  assert.equal(first.body.id, second.body.id);
  assert.equal(t.db.prepare('SELECT COUNT(*) AS n FROM leads').get().n, 1);
  assert.equal(t.db.prepare('SELECT COUNT(*) AS n FROM outbox').get().n, 1);
});