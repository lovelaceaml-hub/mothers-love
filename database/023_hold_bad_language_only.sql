-- 023: the database's own hold check keeps only bad language (Anthony, 2026-12-01: "just remove
-- all of them except for bad languages"; then "Just publish them" for the four held ones).
--
-- Pull request #61 narrowed the app's check, but mothers_love.ml_needs_hold (migration 001) still
-- carried the contact, health and private-matter word lists, so Publish on a held recognition
-- answered FILTER_HOLD. This replaces only that function's body with the bad language list. Its
-- name, arguments, owner and grants stay as they are; nothing else changes.
--
-- Record it afterwards in mothers_love.schema_migrations with this file's SHA-256, as 017 to 022 were.
--
-- Rollback: run the ml_needs_hold definition from database/001_mothers_love.sql again.
BEGIN;

DO $hold_bad_language_preflight$
BEGIN
  IF pg_catalog.to_regprocedure('mothers_love.ml_needs_hold(text)') IS NULL THEN
    RAISE EXCEPTION 'mothers_love.ml_needs_hold(text) is missing';
  END IF;
END
$hold_bad_language_preflight$;

CREATE OR REPLACE FUNCTION mothers_love.ml_needs_hold(value text)
RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path = '' AS $$
  SELECT COALESCE(value, '') ~* '\m(fuck|fucking|shit|bitch|asshole|cunt|motherfucker)\M'
$$;

DO $hold_bad_language_postflight$
BEGIN
  IF mothers_love.ml_needs_hold('kept my secret, in the hospital, fighting the good fight') THEN
    RAISE EXCEPTION 'ml_needs_hold still holds ordinary words';
  END IF;
  IF NOT mothers_love.ml_needs_hold('what the shit') THEN
    RAISE EXCEPTION 'ml_needs_hold no longer holds bad language';
  END IF;
END
$hold_bad_language_postflight$;

COMMIT;
