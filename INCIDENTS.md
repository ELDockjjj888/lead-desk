# Incidents

## 1. Late-night leads missing from the morning summary

**How I found it:** With AI help, I compared the two date lines in `digestWindow`. `end` had `+05:30` but `start` did not. I then wrote a test that runs in UTC, and it failed.

**Cause:** The code (and README) assumed Lambda in Mumbai runs on IST. Lambda runs on UTC by default. So the summary started at 05:30 IST, and leads from 00:00 to 05:30 IST were skipped. It worked on an IST laptop, which hid the bug.

**Fix:** Added `+05:30` to the start time.

## 2. "Leads today" drops back to zero

**How I found it:** With AI help, I read `app.js` and saw the count was a variable in memory. The README says Lambda runs several copies and shuts idle ones down.

**Cause:** Each copy kept its own count, and a new copy started at 0.

**Fix:** `/api/stats` now counts today's leads (from midnight IST) in the database.

## 3. Leads list is slow

**How I found it:** With AI help, I read the list route and saw database queries inside a loop. The README says each query takes about 10 ms.

**Cause:** 2 extra queries per lead, so about 800 queries for 400 leads (around 8 seconds).

**Fix:** One query now returns leads with owner name and notes count.

## 4. Sales manager can see Accounts leads

**How I found it:** With AI help, I compared `access.js` with the rules in its own comment, then checked every route that reads a lead.

**Cause:** Managers were treated like admins. Also, the lead detail and add note routes did not check access, so anyone signed in could use any lead id.

**Fix:** Managers are limited to their team, and both routes use the same access rule.

## 5. Notes empty after the database migration

**How I found it:** With AI help, I read the migrations and checked the `WHERE` line in `003`.

**Cause:** `003` added an empty `content` column, then copied only rows where `content IS NOT NULL`. That matched no rows. The text was still in `body`.

**Fix:** New migration `004` copies `body` into `content` where it is empty. `003` is unchanged because it already ran in production. The seed script now fills `content` too.

## 6. Duplicate leads and thank-you emails

**Found:** A test sending the same submission twice at once: 2 leads, 2 emails.

**Cause:** `submission_id` was stored but never checked.

**Fix:** Unique index (migration 005), save before emailing, skip the email for repeats. Old duplicate leads are kept.