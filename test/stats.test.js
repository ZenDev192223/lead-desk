import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from './helpers.js';

test("leads today comes from the database, not this server's memory",async(context)=>{


    const t = await startTestServer({ clock: () => new Date('2026-12-22T10:00:00+05:30') });
    context.after(() => t.close());
})