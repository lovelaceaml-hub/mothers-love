# The Words of Mother's Love

Shared defaults: `~/.claude/INSTRUCTIONS.md`

## Read first
- `docs/HANDOFF.md`: what is live, rollback points, open items.
- `docs/CONTRACT.md`: the full product contract; later plans override it where they say so.
- `docs/HISTORY.md`: release notes, newest first, and what still lives outside `main`.

## Active plan
- `docs/PLAN-35-november-followups.md`: the nine follow-ups of 2026-11-11 (expression cards named by
  what they show, admin history kept, cleanup, old branches, the second complete browser run, the
  backup's cloud copy). Its table tracks current status.
- `docs/PLAN-34-november-additions.md`: the 3D world retired for now, a kept half-written
  recognition, the early first read, the heart button's spoken count, admin details (Plan 18
  Section C, migration 021 applied 2026-11-12 UTC), the practice database builder (not hosted) and the test clock fixes.
  Released 2026-11-11; its Open decisions list remaining items.
- `docs/PLAN-32-polling-schedule.md`: Pacific-time public polling and explicit last-content
  retention during planned ten-minute/overnight pauses. This overrides the planned-pause
  freshness rule only; failure, expiry and received privacy overrides retain their safeguards.
- `docs/PLAN-31-display-efficiency.md`: TV efficiency. Live: pull requests #30 and #39 merged on
  2026-10-12 and migration 020 is in the ledger (applied the same day). Its Build log has the record.
- `docs/PLAN-18-keep-forever-and-admin-details.md`: complete. Section C (admin sees all details)
  shipped in Plan 34 with migration 021; its Build log has the record.

## Check your work
- `npm run typecheck`, `npm test`, `npm run build`, `npm run test:e2e`; `npm run lint` has known
  debt (see docs/HANDOFF.md). Run npm and npx with `npm_config_cache=/tmp/npm-cache`.
- The default test browser has no WebGL 2; the 3D heart journeys in
  `tests/color-polish-scenes/peace-in-practice-heart3d.spec.ts` request software WebGL.
- Use isolated synthetic records for local and deployed smoke tests. Report browser verification
  separately from physical TV or phone checks.

## Project conventions

Deploy and Git
- **Pushing to `main` deploys to production (the church TV displays it).** Ship changes to `main`
  via feature branches and pull requests (pushing feature branches creates Vercel previews, except
  `codex/home-tv-family` and `feat/tv-display-efficiency` which have preview guards).
- Local building, dependencies, and this app's own Vercel hosting are authorized; target this
  app's confirmed resources for production changes.
- Branches: `feat/<area>-<subject>` or `fix/<area>-<subject>`, areas `app` (campaign and form), `tv`
  (2D TV view), `world` (3D world), `admin`, `infra`. Tag retired branches as
  `archive/<old-branch-name>`. Preserve local-only `world-kit/*` branches.
- Keep the main checkout `$HOME/Projects/mothers-love` on `main`, and place additional worktrees
  under `$HOME/Projects/mothers-love-worktrees/`, one per live branch. World art, hosts, and film
  are organized in `$HOME/Projects/mothers-love-world` (its own `AGENTS.md`).
- Documents live in `docs/` on `main`, one set. Plans are numbered by the date of their first commit
  (next: 36) and each keeps a Build log.
- Store run evidence (captures, probe output, scratch) in Drive rather than Git:
  `My Drive/Projects/Mother's Love/The Words of Mother's Love`. Use `git add -f` when a capture
  explicitly belongs in the repo.
- `docs/source-handoff/` and the original Downloads handoff files are kept as historical reference.
- Reference HTML is design evidence; preserve the Bubble Board, approved look, and exact campaign
  wording.

Data and database
- Use synthetic data in agent prompts, Git, fixtures, screenshots, and logs, keeping real
  recognitions, submitted names, and other apps' databases private.
- Shared Supabase project `cvuwdlmlukepwfffpgdu`: scope work to the `mothers_love` schema, runtime
  login `mothers_love_runtime`, and `public.ml_*` bridge functions, preserving other apps' objects,
  global default privileges, and exposed schemas. Use targeted migrations with strict TLS rather
  than resets, `db push`, migration repair, or schema-wide diffs. Additive auth redirects can be
  added while preserving existing entries. The shared church backup includes the campaign's lasting
  rows (since 2026-11-11) and stays in the private backup folder outside Git.
- Migrations live in `database/` and name their rollback in the header, recorded in
  `mothers_love.schema_migrations`. Ledger as of 2026-11-12: 015, 018, 020, 021, and 022 are
  applied; 010, 011, and 013 have no ledger row yet.
- Admin history (`mothers_love.admin_audit`) is kept alongside recognitions (migration 022) and
  records the acting account, action, reason category, and version (without names or messages).
- Practice database tooling (`scripts/practice-database.sh`, `database/practice/seed.sql`) stays in
  the repo for local made-up datasets (targeted away from production) and is currently unhosted per
  Anthony's 2026-11-11 note ("No practice database.").
- If rolling back past merge `43d801f` (keep forever), roll back the database first
  (`docs/runs/2026-09-23-keep-forever/lanes/SB.md`) or roll forward.
- Every route enforces server authorization, keeping private display fields and elevated keys
  server-side. Missing backend configuration closes collection with a truthful message.

Product invariants
- One campaign, public submission without accounts, one recipient, distinct expression selections.
  Names: nonblank, up to 80 graphemes, any shape, handled consistently with moderation and safe
  rendering (keeping full names intact). Messages: up to 500 graphemes, displayed in full without
  truncation, clipping, or ellipsis. Submitted names are admin-only.
- Normal submissions publish after checks; only bad language (and a failed check) holds one for
  review (Anthony, 2026-12-01: "just remove all of them except for bad languages"; contact, health,
  and private-matter words publish normally). No AI at runtime. Children follow the same rules.
- Owner and Moderator: verified individual email and password, no authenticator; Owner has access,
  device, and permanent-delete authority; both invalidate with a reason. Privacy hides keep counts,
  invalidations reverse once, and restores avoid double counting.
- Reporting date is first publication in Los Angeles time, Sunday-start weeks. Daily anonymous
  aggregates persist without personal links. Likes are separate from totals, ordering, feature
  priority, and lifetime.
- Recognitions are kept forever and stay on the home page; the TV draws from the latest 100;
  browsers receive an expiry at most 7 days ahead; other personal copies keep short lifetimes.
- Quiet, neutral, and privacy overrides cancel every display mode; offline grace is 60 seconds from
  the last successful verification. Plan 32 retains last verified content during planned
  ten-minute/overnight polling pauses; genuine failures and fast-window freshness keep the 60-second
  limit, and known expiry/received privacy overrides apply immediately.

Home page, form and admin
- Home: the latest 100, then "Show older recognitions" adds 100 older per tap (`/api/feed/older`,
  `public.ml_public_feed_older`, 017); older pages are re-read on every refresh so hides reach them.
  Moderation details stay private; feed allowlist and boundaries: `docs/PLAN-03-live-feed.md`.
- Hearts: one toggleable like per browser, no sign-in (`docs/PLAN-04-polish-and-hearts.md`). Keep
  hearts flicker-free: the 10 second refresh keeps confirmed hearts unchanged while counts load; a
  tap fills at once, then the server count replaces it, rolling back on failure. The heart button's
  accessible name holds its count ("Like recognition for <name>, 12 likes").
- A half-written recognition is kept in the tab's session storage (`src/lib/recognition-draft.ts`),
  local to the tab rather than the server or persistent storage, cleared on send and on Start over,
  and ignored after a day.
- The home page and the form start their first read from a fixed inline script in the page's HTML
  (`src/lib/early-read.ts`); the answer passes the same checks and its age counts from its real start.
- `/recognize` shows the form cleanly without a feed; the receipt screen after sending shows the
  home page's Recent recognitions list (`tests/receipt-feed`).
- Each expression card's button is named by its own content (number, phrase, meaning, example) with
  `aria-pressed` for the choice, without a separate `aria-label` (matching axe 4.14 accessible-name
  checks).
- Expression cards: one per row at every width, number, quoted expression, check indicator, full
  explanation beneath in quieter text. Gold shimmer marks selected cards rather than the submit
  button.
- Phones: the shimmering Share a recognition action (6 second pulse) dominates above the medallions
  and feed; recent cards are compact while showing complete messages at `.875rem` or larger.
- Approved look: warmer, lighter type; rounded panels that fit their content; a scrollable feed;
  coral and gold primary action; gentle decorative motion with pause; Admin and TV View links
  grouped at the bottom. Keep reduced-motion support, privacy states, feed data timing, and server
  access rules.
- Copy: simple task-oriented instructions, exact campaign catalog wording, useful errors, concise
  action consequences, without age-specific or personal-data duration explanations on app screens.
- Admin list: the Recognitions screen and review inbox send a 1-based page the API converts to the
  database's 0-based page; passing it straight through hides the newest 50. The list is oldest
  first, numbered by arrival (migration 015, applied 2026-11-12); a database without it reports
  that status on screen.

TV at /display (renderer in `public/color-polish/core/` and `public/color-polish/scenes/`)
- `/display` opens for anyone with the link: a read-only, explicitly projected snapshot, no code,
  login, device registration, session token, or acknowledgement. Admin stays secured; global
  settings, neutral and quiet, expiry, cleanup gating, and offline safety still apply. Kiosk mode
  (`?kiosk=1`) adds fullscreen and a wake lock; the service worker has no fetch handler, so the live
  display stays uncached.
- An open `/display` reloads itself once a new version is live (`DisplayBuildWatch`, `/api/display/build`):
  checked every 5 minutes, after two matching reports, at most once per build per tab; a failed
  check changes nothing. Local builds have no version and stay loaded.
- TV personal content comes from the verified public snapshot; Neutral, Quiet, expired, and stale
  states clear it. Admin and sign-in pages show no feed.
- Color Polish activation and rollback use SQL (`docs/runs/2026-09-10-color-polish/research/activation.sql`
  and `rollback.sql`).
- Transient poll failures keep the display stable while the last good snapshot is under 60 seconds
  old, and the renderer iframe stays mounted across status changes. TV reads use their own bounded
  client lifecycle, separate from the mutation pool.
- Click, tap, ArrowRight, or Space advances the live TV (inactive in the Display Studio sample
  preview). The countdown ring hides outside normal mode, when rotation is paused or a scene is
  forced, in still mode, and during arrivals and transitions.
- Heart count changes keep active arrivals running (`core/host.js`). The two empty `.arrival-rosette`
  layers stay as anchors for the stage tick and its tests.
- Bubble entrance (`core/transitions.js` and `.css`, tested in
  `tests/color-polish-scenes/bubble-entrance.spec.ts`): bubbles fade and grow in one at a time,
  shuffled at uneven intervals, from about halfway through the 1.15 second fade, all settled by
  about 3.5 seconds, instant in still mode and reduced motion. It animates the inner circle and
  rings while preserving each bubble's position and drift.
- Circular Bubble Board with drift, sparkle, bounce, trails, and constellations stays, and each
  screen keeps its distinct motion alongside readable long-message panels. Titles sit top right in
  the header. Garden's bubbles are its feed (other eligible screens keep the recent rail). Garden
  takes new records on the next good snapshot even when full or paused, keeps unchanged polls stable,
  and refills hidden or expired slots.
- The header likes count is every like on every published recognition (`/api/display/likes-total`,
  018), falling back to the latest 100 only while the total is unavailable.
- Peace in Practice 3D heart (scene 9): `public/color-polish/scenes/peace-in-practice-heart3d.js`
  (mesh in `peace-in-practice-heart-mesh.js`) at full ribbon sweep, with heading words drawn on top
  of the ribbon tips. Keep the Canvas 2D heart in `peace-in-practice.js` as the fallback alongside
  the 3D scene. The heart owns no loop (the core calls draw), returns its graphics context on
  leaving, and preserves the renderer page's content policy.

The 3D world at /world
- **Status** (Anthony, 2026-11-11: "Retire the 3d world for now"; "Hide it, keep it"). While
  `WORLD_RETIRED` in `src/lib/world-retired.ts` is true, `/world` and `/display/world-preview` open
  the home page and its code, art, and unit tests remain preserved for when it is re-enabled.
- Dedicated page beside the TV view, separate from the TV playlist, `/display`,
  `src/components/display/color-polish`, and `public/color-polish`. Everything stays 3D.
- One URL model, `src/components/display/world/art/design-mode.ts`, read alike by server and
  browser. The design look is the default and opens the TV page; `?art=classic` and `?art=cinematic`
  captures match the baselines in Drive `3D World/previews/baselines/`. `?source=sample` is
  fictional; `?view=explore` opens the explorer with map and Settings. `/display/world-preview`
  redirects to `/world` with its query.
- Quality starts on Automatic (High and Low stay in Settings) and steps down a tier below 25 fps.
  The world reads `/api/display/color-polish`; unsafe states (quiet, neutral, disabled, expired,
  stale, source switch) clear every pearl, skin, bubble, and the ticker at once. The pinned first
  pearl (`studyReviewFeed`) is for sample content on `?view=explore`.
- Code: `art/` (design locations in `art/design/`), classic `districts/` and `legacy-scene/`. Split
  files keep their names and re-export their symbols. Long methods of `WorldEngine`,
  `WorldRecognitionBubbles`, and `StudyPearlSkin` live in companion modules (`world-engine-frame.ts`,
  `pearl-skin-dress.ts`, and similar) as `this: TheClass` functions behind one-line forwarders, so
  members they read omit `private`. Page state is `useWorldExperience`; its panels are render
  functions called in place. `scripts/review/move-check.mjs` verifies a file split is a pure move.
- Review: `DESIGN_REVIEW_CHANNEL=chrome node scripts/review-world-design.mjs` against a production
  build on port 32743, `DESIGN_REVIEW_MODE` one of `stills`, `tour`, `quality`, `parity`,
  `kit-faults`. Acquire `$HOME/Projects/mothers-love-worktrees/.build-lock` first (exists only while
  held). Live preview checks assert attributes without capturing screenshots of real records.
