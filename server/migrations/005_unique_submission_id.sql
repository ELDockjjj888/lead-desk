-- Production may already hold duplicates. Keep every lead, but leave the
-- submission_id only on the first copy so the unique index can be created.
UPDATE leads SET submission_id = NULL
WHERE submission_id IS NOT NULL
  AND id NOT IN (SELECT MIN(id) FROM leads WHERE submission_id IS NOT NULL GROUP BY submission_id);

CREATE UNIQUE INDEX leads_submission_id ON leads (submission_id);