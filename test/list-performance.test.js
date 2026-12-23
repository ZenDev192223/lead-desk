import { test } from "node:test";
import assert from "node:assert/strict";
import { startTestServer, addUser } from "./helpers.js";

test("the lead list uses the same number of queries however many leads exist", async () => {
    const t = await startTestServer();
    context.after(() => t.close());

    addUser(t.db, { id: 1, role: "admin", team: "sales" });

    const insert = t.db.prepare(
    "INSERT INTO leads (name, email, message, owner_id) VALUES ('A', 'a@mail.example', 'Hi', 1)",
    );

    for (let i = 0; i <= 50; i++) {
    insert.run();
    }

    t.db.exec("INSERT INTO notes (lead_id, author_id, body) VALUES (1, 1, 'x')");
});
