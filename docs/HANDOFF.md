# Handoff: The Words of Mother's Love

The current state on one page, as of 2026-12-18. What happened before is in [HISTORY.md](HISTORY.md); the rules are in [CONTRACT.md](CONTRACT.md) and [PROJECT-REFERENCE.md](PROJECT-REFERENCE.md).

## Now

- Production is `main`, served at https://mothers-love.vercel.app. Pull request #67 added the moving notice on 2026-12-18; pull requests #62 and #63 added migration 023 and its record.
- The last deployment verified on Vercel is `dpl_BFoKZfmc7H73i1ARwSCRHJnXc7G3` (pull request #52, 2026-11-11). Later merges deployed by push; their deployment ids are not recorded here.
- The moving notice is hidden until `NEXT_PUBLIC_ML_MOVING_DATE` is set in Vercel to a date in YYYY-MM-DD format. It appears on pages other than the TV, its renderer and the retired world. The switch plan is in the lvzion-official project at `docs/mothers-love/SWITCH-PLAN.md`.
- Migration 023 was applied 2026-12-01 at 20:47:58 UTC with its ledger row (SHA-256 `c4494c4c272d6c26f8f621637d291de6322d31b28921a2b3e4fdd5669b7be7b6`); `ml_needs_hold` is false for an ordinary phrase and true for bad language. The 4 held recognitions were published; the review inbox showed 0 waiting.
- The 3D world is retired behind `WORLD_RETIRED` (`src/lib/world-retired.ts`); `/world` opens the home page.
- On 2026-12-09 the repository was cleaned: documents condensed into this set, plans and run logs removed from the tree (kept in Git history), unused public files removed.

## What is live

| Surface | Link | Notes |
| --- | --- | --- |
| Home | https://mothers-love.vercel.app | Latest 100 published recognitions, Show older recognitions adds 100 per tap; hearts; Share a recognition |
| Form | https://mothers-love.vercel.app/recognize | The form only; a half-written recognition stays in the tab; the receipt shows recent recognitions |
| Expression guide | https://mothers-love.vercel.app/expressions | The nine expressions with everyday examples |
| TV | https://mothers-love.vercel.app/display | Eleven screens; click, tap, ArrowRight or Space advances; the campaign song behind it; header likes count covers every like; LV Zion's church display (https://lvz.app) may frame it |
| TV kiosk | https://mothers-love.vercel.app/display?kiosk=1 | Enter full screen and a wake lock; installs fullscreen on Android |
| Admin | https://mothers-love.vercel.app/admin/login | Email and password, no authenticator; list oldest first, numbered, with likes and history |
| Display Studio | https://mothers-love.vercel.app/admin/display | Sample preview of the eleven screens and the TV settings |

## Rollback

- App: Vercel, Deployments, the previous production deployment, Promote. Before #52 that is `https://mothers-love-jp2wsf8xk-lvzion.vercel.app` (pull request #50).
- Never roll the code back alone past merge `43d801f` (keep forever); roll the database back first or roll forward ([PROJECT-REFERENCE.md](PROJECT-REFERENCE.md#data-and-database)).
- Each migration names its own rollback in its header. 023: run the `ml_needs_hold` definition from `database/001_mothers_love.sql` again.

## Database

Supabase project `cvuwdlmlukepwfffpgdu`, schema `mothers_love`, runtime login `mothers_love_runtime`. Ledger `mothers_love.schema_migrations`, as last read or written:

| Migrations | Status |
| --- | --- |
| 001 to 009, 012, 014 (`014_recognition_archive.sql`), 016 to 019 | Applied with ledger rows (15 rows on 2026-10-12, latest 019) |
| 010, 011, 013 | In use live; no ledger row (recorded 2026-11-12) |
| 020 | Applied; ledger row found 2026-11-11 |
| 021, 022, 015 | Applied 2026-11-12 UTC with ledger rows |
| 023 | Applied 2026-12-01 with its ledger row |
| `014_color_polish_live_feed.sql` | Never run and not needed (Live Recognitions uses its defaults). Its number collides with the applied 014; renumber it before it is ever run |

The nightly church data backup (a separate project on Anthony's Mac) copies every lasting `mothers_love` table to a private Drive folder. Restore from that project with its rehearsal first, never straight into the live database.

## Open items

1. **Hardware checks** ([HARDWARE-CHECKS.md](HARDWARE-CHECKS.md)): the church TV at viewing distance, one real arrival on it, a phone scanning the TV's QR code, a fresh Owner sign in, and the Android kiosk. None is recorded except part of check 4.
2. **Church backup's cloud copy**: waits on Anthony in the church-data-backup project (merge its pull request 8, then the Google Drive sign in at the Mac). Until then the nightly Mac backup is the only copy. Status last checked 2026-11-11.
3. **Saved TV playlist durations**: the code defaults are 60 seconds per screen and 180 for Garden; whether the saved live playlist still holds older durations was not read. Changing it is a Display Studio save for Anthony.
4. **Open pull request #60** (account-neutral Drive paths in old run records and plans): most of the files it edits were removed from the tree on 2026-12-09, so it can be closed or rebased.
5. **Tests parked on the cloud runner** (`tests/cloud-parked.ts`): four have no cause found yet, one of them covering the TV's refresh. The TV fallback journey's cause was found and fixed on 2026-12-09 (a snapshot body without recognitions crashed `V6DisplayExperience`); it stays parked until a cloud run passes. A third complete browser run, needing Anthony's approval, would confirm a clean cloud run.
6. **Code left alone on purpose** (Plans 33 and 35): `PublicFeedProvider.tsx` and `V6DisplayExperience.tsx` stay long, because splitting them safely needs a clean complete browser run; the world's feed accepts only strong tags (moot while retired).
7. **Repository size**: almost all of it is old screenshots in Git history. Shrinking it needs a history rewrite, which is Anthony's decision.

## Rules that matter on the next change

- A push to `main` deploys production. Ship through a pull request Anthony merges.
- No real recognition, submitted name or other personal data in Git, fixtures, screenshots or logs.
- `/display` and its eleven screens are the TV. The 3D world, when it returns, stays its own page.
- Nothing written for Anthony contains an em or en dash.
- Keep functions in `sfo1` beside the database, and accept weak tags and the host's empty 304 in any browser code that sends `If-None-Match`.
- Complete test suites need Anthony's explicit approval for that run; most browser journeys depend on the Pacific fast windows ([PROJECT-REFERENCE.md](PROJECT-REFERENCE.md#checks)).
