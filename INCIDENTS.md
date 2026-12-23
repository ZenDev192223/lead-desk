## 5. Notes show up empty 

**Report:** After the Latest migration,notes on every lead are empty

**How I found it:** The app reads notes from `content`,so I checked migration 003,which fills that column.

**Cause:** The UPDATE used `WHERE content is NOT NULL`. A new column is NULL in every row,so nothing was copied. the text was still safe in 'body'.

**Fix:** Added migration 004 to copy `body` into empty `content`. I didn't edit 003 because it has already run in production. Also fixed the seed script.

**Test:** `test/notes-migration.test.js` writes a note before 003, runs all migrations and checks the text. It failed before the fix and passes after.

## 1. Late-night leads missing from the summary

**Report:** Leads that come in late at night are missing from the next morning's summary.

**How I found it:** Checked how `digest.js` calculates "yesterday" and ran it with the server timezone set to UTC.

**Cause:** The start time had no timezone, so it used the server's clock. Lambda defaults to UTC even in Mumbai, so the window began at 5:30 AM IST. Leads from midnight to 5:30 AM were in no summary.

**Fix:** Added `+05:30` to the start time, matching the end time.

**Test:** `test/digest.test.js` runs in UTC and checks leads on both sides of each midnight. It failed before the fix and passes after.

## 2. "Leads today" drops to zero

**Report:** The counter sometimes resets on the live site but works on a laptop.

**How I found it:** Traced `/api/stats` to a variable in `app.js`, then compared that with the production notes in the README.

**Cause:** The count was held in memory. Lambda runs several copies, each with its own count, and new copies start at zero. A laptop runs only one.

