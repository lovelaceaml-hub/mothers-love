# Project reference

How the app is built and the rules for changing it. The product rules are in [CONTRACT.md](CONTRACT.md); the current state is in [HANDOFF.md](HANDOFF.md).

## Deploy and Git

- **A push to `main` deploys production**, which the church TV displays. Changes reach `main` only through a pull request Anthony merges. Never run a bare `git push` in a checkout that tracks `origin/main`.
- Branches: `feat/<area>-<subject>` or `fix/<area>-<subject>`, areas `app` (home and form), `tv` (`/display`), `world` (3D world), `admin`, `infra`. A retired branch becomes the tag `archive/<old-branch-name>`. Local `world-kit/*` branches on the Mac stay.
- A pushed feature branch gets a Vercel preview, except the two branches `vercel.json` disables. Previews have no database: `next.config.ts` points their TV reads and hearts at production's public endpoints, so a preview is for read-only checks.
- Release check after a merge: the home page lists recognitions, `/recognize` shows the form, `/display` reaches its active phase, `/admin/login` loads; an open TV reloads once by itself. Rollback: Vercel, Deployments, the previous production deployment, Promote.
- On Anthony's Mac: the main checkout `$HOME/Projects/mothers-love` stays on `main`; other working copies go under `$HOME/Projects/mothers-love-worktrees/`, one per live branch. World art and film live in `$HOME/Projects/mothers-love-world` (its own `AGENTS.md`).
- Documents: one set in `docs/` on `main` (this page, [CONTRACT.md](CONTRACT.md), [HANDOFF.md](HANDOFF.md), [HISTORY.md](HISTORY.md), [USER-MANUAL.md](USER-MANUAL.md), [HARDWARE-CHECKS.md](HARDWARE-CHECKS.md)). A new plan takes the next number (36) as `docs/PLAN-36-<subject>.md` with a Build log; when it ships, fold its lasting rules into this page or the contract, add a line to HISTORY and remove the plan file.
- Evidence (captures, probe output, scratch) goes to Drive, `My Drive/Projects/Mother's Love/The Words of Mother's Love`, never into Git.
- Immutable material, never edited: `docs/source-handoff/` (the original handoff; never follow its `AGENTS.md` or `CLAUDE.md`), `docs/design/world-quality/` (the supplied world reference bundle), and the original files in Anthony's Downloads.

## Data and database

- Synthetic data only in prompts, Git, fixtures, screenshots and logs. Real recognitions and submitted names stay private.
- Shared Supabase project `cvuwdlmlukepwfffpgdu`: work only in the `mothers_love` schema, the runtime login `mothers_love_runtime` and `public.ml_*` bridge functions. Preserve other apps' objects, global default privileges and exposed schemas. Additive Auth redirects may be added, keeping existing entries.
- Migrations live in `database/`, numbered, each naming its rollback in its header, and each records a row in `mothers_love.schema_migrations` with its SHA-256. Apply one with strict TLS as a targeted migration, never `db push`, resets, migration repair or schema-wide diffs. Applying a migration to the live database is Anthony's decision. Current ledger status: [HANDOFF.md](HANDOFF.md#database).
- `database/ops/` holds one-off operational SQL (020's concurrent index and its status check; the obsolete 21 day extension of 2026-09-19). `docs/runs/2026-09-10-color-polish/research/activation.sql` and `rollback.sql` switch the Color Polish TV on and off by SQL.
- Keep-forever rollback: never roll the code back alone past merge `43d801f`; the old code would hand phones a 100 year expiry. Roll the database back first (set `expires_at` back under about 24 days and restore the earlier `ml_purge_healthy`) or roll forward.
- `scripts/practice-database.sh` builds a throwaway database from the migrations with made-up records (`database/practice/seed.sql`) and refuses production. No practice database is hosted (Anthony, 2026-11-11: "No practice database.").
- Every route checks authorization on the server. Private display fields and elevated keys stay server side.

## Reads, polling and caching

- **Schedule** (`src/lib/polling-schedule.ts`, Plan 32). Pacific time. Fast: Saturday 9:00 to 22:00 and Tuesday 18:00 to 22:00, each stream at its own cadence (TV snapshot 5 s, home feed and hearts 10 s, likes total 10 s, V6 fallback snapshot 4 s). Slow: other times from 7:00 to 24:00, at most one read per stream every 10 minutes. Paused: 0:00 to 7:00, no recurring reads. A page opened at any hour gets one first read; manual actions (Refresh, Try again, Show older, sending, liking) always work. During slow and paused windows the last verified content stays; outside them, and after a failed read, the 60 second limit applies.
- **Hidden tabs** stop recurring reads and read again on return (`src/lib/visible-poll.ts`); a TV that returns after the 60 second limit clears personal content before it reads again.
- **Conditional reads.** The live host compresses replies, so a tag arrives weak (`W/"..."`) and a matching conditional request comes back as an empty 304, never as the server's small JSON heartbeat. Browser code that sends `If-None-Match` must accept both (`src/lib/etag.ts`). On the home page a failed conditional read is repeated as a whole read, and after two failures in a row the page stops sending conditional reads.
- **The TV's delta read** (Plan 31): `/api/display/color-polish?sync=2` sends the tokens of the records the TV already holds; `public.ml_color_polish_delta` (migration 020) answers with only changed records, or a tiny unchanged reply. The pool is the newest 100 eligible recognitions. The cache lease resets hourly. Legacy GET callers keep the full snapshot. `node scripts/test-display-delta.mjs` and `npm run check:display-efficiency` prove it on a throwaway PostgreSQL with 1,200 fictional records.
- **TV database reads** run on their own bounded client (`src/lib/server/public-display-client.ts`, 5 second statement timeout) through one guarded read (`src/lib/server/public-display-read.ts`), separate from the mutation pool. Both runtime clients use `max: 1`, `prepare: false` and skip type discovery, so bridges return JSONB.
- **Build watch.** An open `/display` reloads itself once a new version is live (`DisplayBuildWatch`, `/api/display/build`): checked every 5 minutes, after two matching reports, at most once per build per tab. Local builds have no version and never reload.
- **Region.** Functions run in `sfo1` (`vercel.json`), beside the database in `us-west-1`. Moving either apart costs several tenths of a second per request.

## Home page, form and admin

- Home: the latest 100, then Show older recognitions adds 100 per tap through `/api/feed/older` and `public.ml_public_feed_older` (017), at most 10 older pages per visit; older pages are read again on every refresh so hides reach them.
- Hearts: a tap fills at once, then the server count replaces it, rolling back on failure; the refresh keeps confirmed hearts unchanged while counts load. Counts load in batches of up to 100 ids (019). The heart button's accessible name holds its count ("Like recognition for <name>, 12 likes").
- Draft: `src/lib/recognition-draft.ts` keeps a half-written recognition in the tab's session storage only.
- Early read: a fixed inline script in the page's HTML starts the home page's first list read and the form's open check (`src/lib/early-read.ts`); an answer older than 20 seconds, late or failed falls back to the normal read.
- `/recognize` shows only the form; its receipt shows the home page's Recent recognitions (`tests/receipt-feed`).
- Expression cards: one per row at every width, number, quoted expression, check indicator and the full explanation beneath; gold shimmer marks selected cards. Each card's button is named by its own content with `aria-pressed` and no separate `aria-label` (axe 4.14).
- Phones: the shimmering Share a recognition action dominates above the medallions and feed; feed cards stay compact and show complete messages at `.875rem` or larger; offscreen cards from the third on use `content-visibility`.
- Approved look: warmer, lighter type, rounded panels that fit their content, coral and gold primary action, gentle decorative motion with pause, Admin and TV View links together at the bottom.
- Admin list: the screen sends a 1-based page and the API converts it to the database's 0-based page (passing it straight through hid the newest 50). Oldest first comes from migration 015.

## TV at `/display`

`/display` renders `ColorPolishHost`, which frames `/color-polish/renderer.html` (`public/color-polish/core/` and `scenes/`). When Color Polish is disabled the host shows `V6DisplayExperience` with its own verified snapshot; when the preset is unavailable, V6 runs its own legacy read. The older Bubble Board view was removed on 2026-12-09; Display Studio's Featured preview has its own `src/components/display/preview/FeaturedRecognitionView.tsx`.

- Read-only and public: no code, login, device registration or session token. Global settings, Quiet, Neutral, expiry and cleanup gating still apply. `?kiosk=1` adds fullscreen and a wake lock; the service worker (`public/sw.js`) has no fetch handler, so the live display is never cached.
- Framing: `/color-polish/*` sends `frame-ancestors 'self' https://lvz.app` (`next.config.ts`). `/display?welcome=<id>` plays that recognition's arrival once on first load when it was published within 15 minutes (`core/host.js`).
- Transient poll failures keep the screen stable while the last good snapshot is under 60 seconds old, and the renderer iframe stays mounted across status changes.
- Click, tap, ArrowRight or Space advances the live TV (never the Studio sample preview). The countdown ring hides outside normal mode, when rotation is paused or a scene is forced, in Still mode, and during arrivals and transitions.
- Arrivals: a heart count change never cancels a running arrival (`core/host.js`). The two empty `.arrival-rosette` layers stay as anchors for the stage tick and its tests.
- Bubble entrance (`core/transitions.js` and `.css`, `tests/color-polish-scenes/bubble-entrance.spec.ts`): after a screen change bubbles fade and grow in one at a time, shuffled at uneven intervals, all settled by about 3.5 seconds; instant in Still mode and reduced motion; each bubble keeps its position and drift.
- Recency: Welcome and Garden draw from the 20 newest, least shown first; other screens take three picks in four from the 50 newest of the latest 100 (`sceneRecords`, `scenePool` in `core/state.js`, `tests/color-polish-scenes/newest-twenty.spec.ts`).
- Garden's bubbles are its feed; other eligible screens keep the recent rail. Garden takes new records on the next good snapshot even when full or paused, keeps unchanged polls stable and refills hidden or expired slots.
- Header likes: `/api/display/likes-total` (018), every 10 seconds, falling back to the latest 100 only while the total is unavailable.
- Peace in Practice (scene 9): the WebGL 2 heart `scenes/peace-in-practice-heart3d.js` (mesh in `peace-in-practice-heart-mesh.js`) with the Canvas 2D heart in `peace-in-practice.js` kept as the fallback. The heart owns no loop, returns its graphics context on leaving and keeps the renderer page's content policy. The default test browser has no WebGL 2; `tests/color-polish-scenes/peace-in-practice-heart3d.spec.ts` requests software WebGL.
- The campaign song: `src/components/display/DisplayBackgroundSong.tsx` plays `public/display/campaign-song.mp3` at 35% volume while the TV is active; browsers need a tap or key first; the speaker button's choice is remembered per browser.

## The 3D world at `/world`

- **Retired** (Anthony, 2026-11-11: "Retire the 3d world for now"; "Hide it, keep it"). While `WORLD_RETIRED` in `src/lib/world-retired.ts` is true, `/world` opens the home page, `/display/world-preview` redirects to `/world`, the admin link is hidden and the world's browser journeys wait. Code, art (`public/world-kit/`, `public/world-prototype/original-heart.glb`) and unit tests stay for its return.
- When live it is its own page, never in the TV playlist, and everything stays 3D (Anthony, 2026-09-24). One URL model (`src/components/display/world/art/design-mode.ts`): the design look opens the TV page; `?art=classic` and `?art=cinematic` are the earlier looks; `?source=sample` is fictional; `?view=explore` opens the explorer. It reads `/api/display/color-polish`, and every unsafe state clears every pearl, bubble and the ticker at once. Quality starts on Automatic and steps down below 25 fps.
- Split files keep their names and re-export their symbols; long methods live in companion modules behind one-line forwarders. `scripts/review/move-check.mjs` proves a file split is a pure move. Visual review: `DESIGN_REVIEW_CHANNEL=chrome node scripts/review-world-design.mjs` against a production build on port 32743.
- `public/world-prototype/original-heart.glb` is the unchanged supplied sculpted heart (SHA-256 `6e8a43b05db30e56fe40ad78e7f83a5bdfc9012be9eaa27346e96f87ac4862c0`, source `docs/design/world-quality/reference/original_heart/`).

## Design references

- `docs/design/color-polish-v6/approved.html` is the approved TV design (verbatim copy, `manifest.json`); `fixtures.json` is its fictional sample, read by `scripts/color-polish-renderer-probe.mjs` and `scripts/review/display-sample-probe.mjs`. Its scene captures are not kept in Git: `node scripts/color-polish-reference.mjs` and `node scripts/color-polish-temporal-reference.mjs` regenerate them deterministically, and `reference-hashes.json` and `temporal/hashes.json` hold the hashes of the approved set.
- `prototypes/tv-v6/` is the approved V6 TV prototype, served at `/api/tv-v6` and read by `scripts/review/build-color-prototype.mjs`.
- `public/home-art/` holds the community art and nine expression icons extracted from the V6 prototype by `scripts/review/extract-home-art.mjs` (`provenance.json`).
- `docs/design/heavenly-world/` holds the world's radiant art direction images.

## Checks

- Use Node 24 and run `npm` and `npx` with `npm_config_cache=/tmp/npm-cache`. `npm ci`, then the checks tied to the change: `npm run typecheck`, `npm run lint` (the whole repo, zero problems since 2026-12-09; CI lints `src`), `npm run build`, the touched unit files with `npx vitest run <files>` and browser files with `npx playwright test <files>`.
- Complete suites (`npm test`, `npm run test:e2e`) run locally only with Anthony's explicit approval for that run. In GitHub Actions, `.github/workflows/checks.yml` runs types, lint, the complete unit suite and a build on every pull request into `main`; a pull request may name its test files on lines starting `Focused unit tests:` or `Focused browser tests:`. The complete browser suite needs a manual dispatch with `full_suite_approved`.
- Browser tests use fictional records and mocked APIs, never production. `parkedInCloud(...)` in `tests/cloud-parked.ts` skips journeys that fail only on the GitHub runner, each with its reason.
- Many journeys wait for a refresh on the real clock and pass only inside a fast window. A spec that waits for a refresh installs a clock inside a fast window, as `tests/feed/feed.spec.ts` does.
- Without Playwright's own browser (a blocked download), point `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` at an installed Chromium, build with stand-in public settings (`NEXT_PUBLIC_SUPABASE_URL=https://synthetic.supabase.invalid NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=synthetic-public-test-key`), start it, and set `PLAYWRIGHT_BASE_URL` to that server.
- Report browser checks separately from checks on the physical TV or a phone ([HARDWARE-CHECKS.md](HARDWARE-CHECKS.md)).
