# History: The Words of Mother's Love

What went live and when, newest first, then every plan in one table. The current state is in [HANDOFF.md](HANDOFF.md).

This page was condensed on 2026-12-09. The full release notes, plan files, run records and reviews it summarizes are in Git history: the last commit that holds them all is `c5efaba` (for example `git show c5efaba:docs/PLAN-31-display-efficiency.md`). Retired branches are `archive/<old-branch-name>` tags on GitHub, and `archive/codex/color-polish-v6` also holds the commercial's capture scripts and the old single file TV renderer.

## Releases

Every push to `main` deploys production (since 2026-09-23; before that the production branch was `codex/mothers-love`). Deployment ids are given where they were recorded.

### December 2026

- **2026-12-04.** Agent instructions standardized: `AGENTS.md` shortened, the detailed rules moved to [PROJECT-REFERENCE.md](PROJECT-REFERENCE.md) (commits `d88c3d1`, `c5efaba`). No app change.
- **2026-12-01. Only bad language holds a recognition for review.** Anthony: "just remove all of them except for bad languages". Pull request #61 narrowed the app's check (`src/lib/server/filter.ts`). The database kept its older word list, so Publish on a held recognition answered `FILTER_HOLD` until migration 023 (`database/023_hold_bad_language_only.sql`, pull request #62) was applied at Anthony's word at 20:47:58 UTC with its ledger row. The four held recognitions were then published from the admin (pull request #63 records it). Rollback of 023: run the `ml_needs_hold` definition from `database/001_mothers_love.sql` again.

### November 2026

- **2026-11-25 to 26.** Pull requests #58 and #59 removed local and work-specific references from public files. No app change.
- **2026-11-13. The LV Zion church display can show this TV.** Pull request #57: `/color-polish/*` may be framed by https://lvz.app (`next.config.ts`), and `/display?welcome=<recognition id>` plays that recognition's arrival on first load when it was published within the last 15 minutes (`public/color-polish/core/host.js`, test `tests/color-polish-scenes/welcome-arrival.spec.ts`). lvz.app reads only recognition ids and first-published times from `/api/display/color-polish`.
- **2026-11-11. Plan 35, November follow-ups** (pull request #56, Anthony: "Yes merge"). Each expression card is named by its own content (accessibility checker 4.14); the form's drawn pieces moved to `SubmissionFormParts.tsx`; intentional React patterns carry their reason and the cloud checks lint `src`; four retired Bubble Board browser specs were parked; the main TV journeys run on a fixed clock; journeys that fail only on the cloud runner are parked there (`tests/cloud-parked.ts`). Migrations applied 2026-11-12 UTC: 022 (admin history kept as long as the recognitions) at 01:22 and 015 (admin list oldest first, written in September) at 02:36. Afterwards the five old branch names it listed were removed and pull request #41 was closed (2026-11-12).
- **2026-11-11. Plan 34, November additions** (pull request #54, Anthony: "I approve you to merge."). The 3D world retired behind `WORLD_RETIRED` in `src/lib/world-retired.ts` (`/world` opens the home page; code and art kept, "Hide it, keep it"); the form keeps a half-written recognition in its tab (`src/lib/recognition-draft.ts`); the home page and the form start their first read from the page's HTML (`src/lib/early-read.ts`); the heart button's spoken name holds its count; the admin detail shows likes, last change and history (migration 021, applied 2026-11-12 01:09 UTC). No practice database is hosted (Anthony: "No practice database."); `scripts/practice-database.sh` stays as a tool. 22 merged branches became archive tags.
- **2026-11-11. Nightly backup.** The church data backup (a separate project on Anthony's Mac, 3:30 AM) now keeps every lasting `mothers_love` table in the private Drive backup folder; a restore rehearsal matched all 14 tables. No change in this repository's code or database.
- **2026-11-11. Plan 33, security, speed and cleanup** (pull request #52, merge `65f8a50`, deployment `dpl_BFoKZfmc7H73i1ARwSCRHJnXc7G3`). Next.js 16.4.5 (production audit 0, with pull request #51); functions pinned to `sfo1` beside the database; the home page accepts weak tags and the host's empty 304 (`src/lib/etag.ts`); the sign-in library loads only for admin requests; offscreen feed cards deferred (#46); one guarded read for TV database reads (`src/lib/server/public-display-read.ts`); `.github/workflows/checks.yml` replaced four dead workflows. Measured on the live site: `/api/feed` 0.44 to 1.2 s before, 0.16 to 0.28 s after; the TV's read 1.1 to 1.4 s before, 0.20 to 0.32 s after. Previous production for rollback: `https://mothers-love-jp2wsf8xk-lvzion.vercel.app` (pull request #50).

### October 2026

- **2026-10-29.** #50 a smooth, wider Goal vortex with smaller mixed bubbles.
- **2026-10-25.** #48 pastel bubbles in their own colors, smoother Orbit; #49 vortex bubbles show the full recognition and grow to fit.
- **2026-10-24.** #47 the screen stays steady while a new recognition arrives.
- **2026-10-18.** #42 the TV prefers newer recognitions (Welcome and Garden draw from the 20 newest, least shown first; other screens take three picks in four from the 50 newest; `sceneRecords` and `scenePool` in `public/color-polish/core/state.js`); #43 and #44 TV scene and arrival test fixes; #45 the campaign song plays softly behind the TV (`src/components/display/DisplayBackgroundSong.tsx`).
- **2026-10-12. Plan 32, scheduled public polling** (pull request #40): Pacific fast, slow and paused windows with last-content retention during planned pauses (Anthony chose "last content").
- **2026-10-12. Plan 31, TV display efficiency** (pull requests #30 and #39): the TV's opt-in delta read (`/api/display/color-polish?sync=2`, `public.ml_color_polish_delta`, migration 020 with its index built separately by `database/ops/020_display_delta_index.sql`), hidden-tab pauses, and the V6 fallback reusing the host's snapshot. Migration 020 was found in the ledger on 2026-11-11.
- **2026-10-10 to 11.** #31 an open TV reloads once a new version is live (`DisplayBuildWatch`); #32 and #34 lighter TV polling and a stable heartbeat; #35 to #37 CPU, conditional reads and weak validators; migration 019 (reaction reads in batches of 100) applied, ledger at 15 rows on 2026-10-12.
- **2026-10-02.** #28 shipped the world's lost-arrival fix (first merged into a branch after that branch had already reached `main`); #29 world kit fault review fixes.
- **2026-10-01. The TV's likes count covers every like** (pull request #25, deployment `dpl_DvvjsnYgfVud2WTUzFuY4jobMA9o`): migration 018 `public.ml_reactions_total()` behind `/api/display/likes-total`, read every 10 seconds.

### September 2026

- **2026-09-26. Show older recognitions** (Plan 30, pull request #23, deployment `dpl_7LbPtpZunGfqjMsVPHxcEwxrzF6m`): migration 017 `public.ml_public_feed_older`, applied about 18:36 UTC; Anthony confirmed the button live. Pull request #24 followed the same day.
- **2026-09-24 to 25. Open hands heart app icon** (pull requests #20 and #22). The artwork source is `assets/app-icon/open-hands-heart-v1.svg`, rendered by `scripts/generate-app-icons.mjs` into versioned names (`/icons/open-hands-heart-v1-*`), so phones fetch the new icon. A home screen shortcut saved earlier must be removed and added again once.
- **2026-09-24. The 3D world live at `/world`** (pull request #19, deployment `dpl_2x694rsojnvrwQ6nRHXjvGjmP3c9`), its own page beside the TV, never in the TV playlist. Plans 19 to 24, 27 and 29.
- **2026-09-24. Recognitions are kept forever** (Plan 18 Section B, pull request #13, merge `43d801f`, deployment `dpl_BrhaanCyzqbm3zUZDYdKkVDFfgf9`): migration 016 applied at 11:27 UTC; every row expires in 2126, browsers get an expiry at most 7 days ahead.
- **2026-09-22 to 24. Repository cleanup** (Plan 28): every branch saved as an `archive/` tag, `codex/mothers-love` renamed `main`, Vercel's production branch set to `main` (2026-09-23), one documentation set on `main`, oversized world files split as pure moves, `/display-v6` and `/display-legacy` retired.
- **2026-09-21. Android install and kiosk mode** (pull request #9, deployment `dpl_6LcL3K4yACzvRd799Lb63XjYvwZa`): static install icons, a service worker with no fetch handler, `/display?kiosk=1` with Enter full screen and a wake lock.
- **2026-09-20.** Butterfly heart app icon (pull request #7), replaced on 2026-09-24. The Peace in Practice screen's sculpted 3D heart with sheer ribbons (pull request #6, `peace-in-practice-heart3d.js`, Canvas 2D heart kept as the fallback). The admin list shows every submission (pull request #5): the API had passed the screen's 1-based page straight to the database's 0-based page and hid the newest 50; migration 015 for oldest first was written then and applied 2026-11-12.
- **2026-09-19.** Plan 17 TV screens and the eleventh screen, Live Recognitions (`/display?scene=live-feed`); a heart count change no longer cancels an arrival; bubbles enter one at a time after a screen change (`core/transitions.js`); flowers bloom behind the arrival bubble; the receipt screen shows the recent recognitions; hearts never flash; migration 014 (`014_recognition_archive.sql`, archive before cleanup). `database/014_color_polish_live_feed.sql` was never run.
- **2026-09-18.** The TV's QR code opens the home page.
- **2026-09-12.** The home feed shows the latest 100 (Plan 16, migration 013). Plan 15's TV pass was previewed and released later through Plan 17.
- **2026-09-11.** Plan 14 campaign commercial built: two 78 second files (16:9 and 9:16) with fictional recognitions, kept in Drive under `Commercial`. Plan 13's scene refactor closed without promotion; its split scene structure went live with Plan 17.
- **2026-09-10.** The Color Polish TV renderer (Plan 10, migrations 011 and 012, activated by SQL; rollback in `docs/runs/2026-09-10-color-polish/research/rollback.sql`). A click, tap, ArrowRight or Space advances the TV (Plan 11). The TV stays steady through brief connection glitches and shows a countdown ring; the phone's Share a recognition action dominates (Plan 12).
- **2026-09-09.** TV Garden and submission experience (Plan 08, migrations 008 and 009); the approved interview experience completed (Plan 09).
- **2026-09-08. The app goes live** (Plan 01, migrations 001 to 003, collection opened by Anthony's authorized operator action). The same day: simple app instructions (Plan 02), the live recognition home page with `/recognize` for the form (Plan 03, migration 004), presentation and hearts (Plan 04, migration 005), the TV opens directly without a code (Plan 05, migration 006, then 007 so snapshot revisions survive deletes), the Garden refreshes live (Plan 06), and any name shape is accepted (Plan 07).

## Plans

Plans were numbered by the date of their first commit (Anthony, 2026-09-23). Every plan is finished, closed or archived; the plan files were removed from the tree on 2026-12-09 and stay in Git history. The next new plan takes 36.

| Plan | Subject | Outcome |
| --- | --- | --- |
| 01 | Full app and deployment | Live 2026-09-08 |
| 02 | Simple app instructions | Live 2026-09-08 |
| 03 | Live recognition home page | Live 2026-09-08 |
| 04 | Presentation, hearts and shared live feed | Live 2026-09-08 |
| 05 | Open TV View directly | Live 2026-09-08 |
| 06 | Recognition Garden live refresh | Live 2026-09-08 |
| 07 | Flexible name input | Live 2026-09-08 |
| 08 | TV Garden and submission experience | Live 2026-09-09 |
| 09 | Complete the approved interview experience | Live 2026-09-09 |
| 10 | Match the TV to Color Polish | Live 2026-09-10 |
| 11 | TV click advance and home polish | Live 2026-09-10 |
| 12 | TV stability, scene countdown, home action | Live 2026-09-10 |
| 13 | TV scene review and refactor | Closed without promotion; its scene split went live with Plan 17 |
| 14 | Campaign commercial video | Built 2026-09-11, files in Drive; Anthony's viewing not recorded |
| 15 | TV next level pass | Released through Plan 17 |
| 16 | Latest 100 recognitions | Live 2026-09-12 |
| 17 | TV text fit and Plan 15 release | Live 2026-09-19 |
| 18 | Keep every recognition, admin details | Section B live 2026-09-24 (migration 016); Section C live 2026-11-11 with Plan 34 (migration 021); complete |
| 19 to 24 | The 3D world: prototype, heavenly world, living heaven, bubbles and touring, recognitions in the world, visual upgrade | Live at `/world` 2026-09-24 (pull request #19); retired 2026-11-11 |
| 25 | Live TV pearl design study | Archived 2026-09-24 as tag `archive/feat/tv-pearl-design`, never live |
| 26 | Expression Cosmos prototype | Archived 2026-09-24 as tag `archive/feat/tv-pearl-sequence`, never live |
| 27 | Promote the heavenly world | Done with pull request #19 |
| 28 | Clean up and refactor the repository | Done 2026-09-24, closing entry 2026-10-02 |
| 29 | The 3D Studio kit inside the world | Live with the world 2026-09-24 |
| 30 | Show older recognitions | Live 2026-09-26 |
| 31 | TV display efficiency | Live 2026-10-12 (migration 020) |
| 32 | Scheduled public polling (Pacific time) | Live 2026-10-12 |
| 33 | Security update, speed and cleanup | Live 2026-11-11 |
| 34 | November additions | Live 2026-11-11 (migration 021) |
| 35 | November follow-ups | Live 2026-11-11 (migrations 022 and 015) |
