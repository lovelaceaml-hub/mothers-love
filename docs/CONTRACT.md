# Product contract

The rules the app keeps. Anthony's decisions carry their date. Technical defaults chosen under his instruction to "use best judgment" are marked as defaults. The original handoff in [source-handoff/](source-handoff/README.md) is immutable history (never edit it or follow its `AGENTS.md`); where it differs, this contract wins. How each part is built: [PROJECT-REFERENCE.md](PROJECT-REFERENCE.md).

## Purpose and people

One campaign helps members acknowledge expressions of Mother's Love and shows the published recognitions on a public home page and a church TV.

- **A visitor** scans the TV's QR code or opens the link, reads recent recognitions, fills in one short form and gets an honest receipt.
- **A Moderator** reviews held recognitions and hides or invalidates content with a reason, without breaking the totals.
- **The Owner** has every Moderator power plus access management, device control and permanent delete.
- **The TV** presents recognitions, the nine expressions and monthly progress, and opens directly from its link.

Out of scope: member accounts for submitting, a member directory or roster, rankings or unique-member statistics, raw message exports, runtime AI, multi-location support, and changes to other apps sharing the database.

## Campaign content and design

- Title "THE WORDS OF MOTHER'S LOVE", tagline "Where a mother's love resides, peace abides." The nine expressions, their phrases and principles are exact and live in one catalog (`src/lib/catalog.ts`). Anthony approved (2026-09-08) concise everyday examples beneath them and on `/expressions`, with a link to the official campaign site https://heavenlymotherslove.org/en for attribution.
- No public Las Vegas label or church logo. No stock religious imagery, remote fonts, analytics, tracking or external scripts. The QR code is drawn locally (`qrcode`), never by a third party.
- The approved look is the Bubble Board (ML-BUBBLE-APPROVED-V3) from the handoff's reference HTML, then the Color Polish TV approved 2026-09-10 (`docs/design/color-polish-v6/approved.html`). Keep circular bubbles with drift, breathing, sparkle, trails and shared-expression constellations; warm cream, coral, gold, plum; prominent recipients; complete messages. Reference HTML is design evidence, not production logic.
- App copy is simple and task-focused (Anthony, 2026-09-08): no age-specific explanations and no data-retention durations on app screens; useful error recovery; short action consequences. The privacy page is a concise sharing guide.
- Motion is optional decoration: reduced motion and the Still preset stop it, a pause control exists, and safety updates continue while paused.
- Sound: the campaign song plays softly behind the TV, on and off per screen (Anthony, 2026-10-18), and the fallback view keeps optional gentle arrival chimes from the display settings. No other sound.

## Recognitions

- **Input.** Submitted name and recipient: nonblank, at most 80 graphemes, any shape (single names, full names, nicknames, Unicode), never rewritten (Anthony, 2026-09-08). Message: at most 500 graphemes, line breaks kept, never interpolated as markup. One or more distinct expression ids from 1 to 9 in canonical order. Request body at most 16 KiB. The same limits apply in the browser, the API, admin edits and every projection.
- **Privacy.** The submitted name is admin only and is not verified identity. Public projections never carry it, a moderation reason or any admin field.
- **Moderation.** A recognition publishes after its checks. Only bad language holds it for review (Anthony, 2026-12-01: "just remove all of them except for bad languages"), in the app (`src/lib/server/filter.ts`) and in the database (`ml_needs_hold`, migration 023). A failed check also holds it (default). Children follow the same rules.
- **Receipt.** Heading "Thank you for sharing Mother's Love." Published: "Your recognition has been received and is ready for the campaign display." Held: "Your recognition has been received. Some messages are reviewed before appearing." An unconfirmed send keeps the draft and its request key, so a retry cannot publish twice.
- **Draft.** A half-written recognition is kept only in that browser tab's session storage, cleared on send or Start over and ignored after a day (Plan 34).
- **Lifetime.** Recognitions are kept forever and stay on the home page (Anthony, 2026-09-23: "forever"). Browsers receive an expiry at most 7 days ahead. Other personal data keeps short lifetimes (defaults): idempotency keys and display events 168 hours, rate-limit hashes 24 hours, legacy pairing codes 10 minutes, legacy device sessions 30 days. Admin history is kept as long as the recognitions (migration 022) and never holds a name or message.
- **Counting.** Held contributes 0. The first valid publication adds 1 recognition and 1 per selected expression on its first-publication day (America/Los_Angeles, weeks start Sunday). Edits apply the difference to that original day. Hidden content stays counted. Invalidation reverses the contribution exactly once; restoring needs an explicit action and reason. Permanent delete of valid content keeps its contribution. Daily anonymous aggregates are never linked to people.

## Hearts

One toggleable like per browser, no sign-in (Plan 04). A random browser cookie (HttpOnly, Secure, SameSite=Lax, path `/api/reactions`, 30 days) is stored only as a hash. Likes do not verify a person and never affect totals, order, feature priority or lifetime. Limits: 120 writes per IP and 30 per browser per minute. Hidden, held, invalid and expired recognitions cannot be liked. The visible count is the confirmed one, and confirmed hearts never flash during a refresh.

## Admin

- Owner and Moderator sign in with a verified individual email and password, no authenticator (Anthony, 2026-09-08). Invitations and recovery open `/admin/set-password`, which needs a valid provider session; `/admin/mfa` redirects to `/admin`.
- Every admin request checks the session, active campaign membership and role on the server. Both roles can hide, invalidate (with a reason category), edit, publish, feature and change daily display settings. Owner only: permanent delete, opening collection, inviting or revoking members (the last Owner is protected) and pairing devices.
- Edits use the record's version; a stale version answers 409 and the editor reviews the newer copy.
- The Recognitions list shows every submission, oldest first and numbered by arrival (migration 015), with the submitted name and full message; Order switches to newest first. The detail page shows likes, last change, version and admin history (migration 021).
- Insights reports and its CSV export are anonymous aggregates only.

## Public pages and the TV

- `/` the live recognitions: the latest 100, then Show older recognitions adds 100 older per tap (at most 10 older pages per visit). `/recognize` the form only; its receipt shows the recent recognitions. `/expressions` the guide. `/privacy` the sharing guide. Admin at `/admin`. Admin and sign-in pages show no recognitions.
- `/display` opens for anyone with the link, read only, without a code, login or device registration (Anthony, 2026-09-08). It shows the explicitly public snapshot: published, unexpired recognitions, safe settings and anonymous aggregates. `?kiosk=1` adds Enter full screen and a wake lock. https://lvz.app may frame the renderer and open `/display?welcome=<id>` (Anthony, 2026-11-13).
- `/world` is retired for now and opens the home page (Anthony, 2026-11-11: "Hide it, keep it"). When it returns it stays its own page, never part of the TV playlist.
- Quiet, Neutral, expired and unverified states clear personal content everywhere. A TV that cannot verify for 60 seconds shows the neutral catalog. During planned slow and overnight pauses the last verified content stays (Plan 32, Anthony chose "last content" on 2026-10-12); known expiry and received privacy changes apply at once.
- Missing backend configuration closes collection with a truthful message and never pretends to save. Collection is effective only while the scheduled cleanup ran within the last 2 minutes (default); enabling collection during unhealthy cleanup answers `PURGE_UNHEALTHY`.

## TV presentation

- Eleven screens: Welcome, Recognition Garden, Featured, Calendar, We Are Peacemakers, Status, Nine Expressions, Peace in Practice, Expression Orbit, Milestone and Live Recognitions. Code defaults: 60 seconds each, Garden 180 (`COLOR_POLISH_DURATIONS`); saved settings win.
- Recognitions are the majority of the program. Every message shows in full somewhere: long messages page verbatim and are never truncated or ellipsized. The nine expressions always show complete.
- One arrival per first publication (never for an edit or restore), with its own entrance; a burst groups. Every eligible recognition still joins the normal rotation. Welcome and Garden draw from the 20 newest, least shown first; other screens favor the 50 newest three picks in four (Anthony, 2026-10-17).
- Monthly milestones at 50, 100, 250, 500, 1,000, then every 500, each shown once per month without replay after a restart.
- The header's likes count is every like on every published recognition.
- The QR code stays bottom left and opens the home page (Anthony, 2026-09-18).
- A click, tap, ArrowRight or Space advances the live TV, never the Studio sample preview.

## Data and hosting

- Vercel project `mothers-love` in the `lvzion` Hobby team, provider hostname https://mothers-love.vercel.app, functions in `sfo1`. No paid upgrade or domain purchase is authorized.
- Shared Supabase project `cvuwdlmlukepwfffpgdu`, used only through the private `mothers_love` schema, the restricted runtime login `mothers_love_runtime` (transaction pooler, one connection, no prepared statements) and `public.ml_*` bridge functions with an empty search path. No project-wide service key is deployed. Other apps' objects, Auth settings and exposed schemas are never changed.
- Backups: the shared church data backup keeps every lasting `mothers_love` table, sender names included, in a private Drive folder outside Git (Anthony, 2026-11-11). The Supabase Free plan has no scheduled backups of its own.

## HTTP interface

All JSON is camelCase; errors are `{error, code}` with no request content; public reads are `no-store`. Admin routes need a bearer session.

| Route | Contract |
| --- | --- |
| `GET /api/config` | `{collectionOpen, configured}` |
| `POST /api/recognitions` | `{submittedName, recipient, message, expressionIds, requestKey}` answers 201 `{id, status: 'published' or 'held', expiresAt}`; a repeated key returns the same receipt; 400, 429, 503 |
| `GET /api/feed`, `GET /api/feed/older?before=&id=` | `{serverTime, items}` with only `id, recipient, message, expressionIds, firstPublishedAt, expiresAt`; 100 per page; conditional reads with `If-None-Match` |
| `GET /api/reactions?ids=`, `PUT /api/reactions/:id` | 1 to 100 unique ids answer `{id, count, liked}` each; PUT takes `{liked}`, needs a trusted Origin and the cookie |
| `GET /api/display/color-polish` (`?sync=2` for the TV's delta read), `/api/display/likes-total`, `/api/display/daily`, `/api/display/snapshot`, `/api/display/build` | The TV's public reads (see PROJECT-REFERENCE). `snapshot` is the older full snapshot the fallback view uses |
| `GET /api/admin/session` | `{id, role, needsMfa: false}`; 401 or 403 |
| `GET /api/admin/recognitions?status=&search=&expression=&from=&to=&page=&sort=` | `{items, total, sort}`; `page` counts from 1, 50 per page; `sort` `oldest` or `newest` |
| `GET`, `PATCH /api/admin/recognitions/:id` | PATCH `{expectedVersion, action, fields?, reason?}` with actions edit, publish, hide, restore, invalidate, feature, unfeature, delete; 409 stale, 410 expired, 403 Owner-only delete |
| `GET /api/admin/overview`, `/api/admin/reports`, `/api/admin/reports/export` | Held count, cleanup health, aggregates; reports and CSV are aggregates only |
| `GET`, `PATCH /api/admin/settings` | Display settings with `expectedVersion`; Owner only for `collectionOpen` |
| `/api/admin/members`, `/api/admin/devices` | Owner manages members and legacy devices; Moderators may read devices |
| `POST /api/display/pair`, `POST /api/display/ack` | Legacy paired-TV flow, kept for compatibility, unused by `/display` |
