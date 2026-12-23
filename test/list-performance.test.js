import { test } from "node:test";
import assert from "node:assert/strict";
import { startTestServer, addUser } from "./helpers.js";

test("the lead list uses the same number of queries however many leads exist", async (context) => {
    const t = await startTestServer();
    context.after(() => t.close());

    addUser(t.db, { id: 1, role: 'admin', team: 'sales' });

    const insert = t.db.prepare("INSERT INTO leads (name, email, message, owner_id) VALUES ('A', 'a@mail.example', 'Hi', 1)");

    for (let i = 0; i < 50; i++) insert.run();

    t.db.exec("INSERT INTO notes (lead_id, author_id, body, content) VALUES (1, 1, 'x', 'x')");

    let queries = 0;
    const prepare = t.db.prepare.bind(t.db);
    t.db.prepare = (sql) => {queries += 1;return prepare(sql);};

    const res = await t.request('/api/leads', { userId: 1 });
    assert.equal(res.body.length, 50);
    assert.equal(res.body[0].owner_name, 'User 1');
    assert.equal(res.body.find((lead) => lead.id === 1).notes_count, 1);
    assert.ok(queries <= 2, `ran ${queries} queries`);

    addUser(t.db, { id: 2, role: 'member', team: 'sales' });
    const memberRes = await t.request('/api/leads', { userId: 2 });
    assert.equal(memberRes.status, 200);
});
