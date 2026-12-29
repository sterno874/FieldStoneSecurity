-- Rename the break-glass account seeded as ARTEX by migration 0029.
-- Login, session checks and password reset still accept the old name, so a
-- token or script issued before this rename keeps working. The password hash
-- and user id stay on the same row.

UPDATE users
SET username = 'FIELDSTONE',
    display_name = CASE
      WHEN lower(btrim(display_name)) IN ('artex', '') THEN 'FIELDSTONE'
      ELSE display_name
    END,
    updated_at = now()
WHERE lower(username) = 'artex'
  AND NOT EXISTS (
    SELECT 1 FROM users u2 WHERE lower(u2.username) = 'fieldstone'
  );
