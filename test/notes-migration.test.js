import {test} from `node:test`;
import assert from 'node:assert/strict';
import { mkdtempSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {openDb, migrate} from '../server/db.js'
import { addUser } from './helpers.js';

test('notes written before content column keep their text',()=>{

    const oldMigrations = mkdtempSync(join(tmpdir(),'migrations-'));
    for(const file of ['001_init.sql','002_notest.sql']) {
        copyFileSync(join(`server/migrations`,file),join(oldMigrations))
    }

    const db = openDB(':memory:');
    migrate(db,oldMigrations)

})