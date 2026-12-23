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

**Fix:** Count today's leads (IST) from the database, which all copies share.

**Test:** `test/stats.test.js` inserts leads without going through the API instance and checks the count. It failed before the fix and passes after.

## 3. Lead list is slow

**Report:** The list takes several seconds with a few hundred leads.

**How I found it:** Looked for database queries inside loops in `GET /api/leads`.

**Cause:** Two extra queries per lead (owner and note count). With 400 leads that is about 800 round trips at 10 ms each, roughly 8 seconds.

**Fix:** Fetch everything in one query and add an index on `notes.lead_id` for the counts.

**Test:** `test/list-performance.test.js` checks the query count with 50 leads. It was 102 before and 2 after.

## 4. Sales manager sees Accounts leads

**Report:** A sales manager can see Accounts team leads.

**How I found it:** Checked the access rules in `access.js`, then every route that reads a lead.

**Cause:** Managers got the same unfiltered query as admins. The single-lead and add-note routes also had no permission check.

**Fix:** Filtered managers by team and applied the same rule to all three routes. Hidden leads return 404, so their existence isn't revealed.

**Test:** `test/access.test.js` checks the list, detail and note routes as a sales manager.

## 6. Duplicate leads and thank-you emails

**Report:** Some people get the message twice and appear twice in the list.

**How I found it:** The form sends a `submission_id`, so I checked how the API uses it.

**Cause:** The ID was saved but never checked, so each tap created a lead and sent an email.

**Fix:** A unique index on `submission_id`, and the lead is saved before the email is sent. A check-then-insert would not be safe with several Lambda copies. Migration 006 handles existing duplicates without deleting leads.

**Test:** `test/duplicates.test.js` sends two identical requests at once. It failed before the fix and passes after.


## Test command
`npm test` failed on Node 22 because `node --test test/` does not search the folder. Changed the script to `node --test`.


## Other things noticed
- `/api/internal/digest` has no authentication.
- Requests without a `submission_id` are not de-duplicated.
- If the thank-you email fails, it is logged but not retried.