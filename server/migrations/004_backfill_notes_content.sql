-- 003 copied nothing because it filtered on "content IS NOT NULL".
UPDATE notes SET content = body WHERE content IS NULL;