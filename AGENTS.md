# The Words of Mother's Love

Shared defaults: `~/.claude/INSTRUCTIONS.md`

## Read first

- `docs/HANDOFF.md`: what is live, rollback points, open items.
- `docs/PROJECT-REFERENCE.md`: full deploy/Git conventions, Supabase schema rules, product invariants, home/form/admin rules, TV `/display` renderer specs, and retired 3D `/world` specs.
- `docs/CONTRACT.md`: full product contract (later plans override where stated).
- `docs/HISTORY.md`: release notes, newest first, and what still lives outside `main`.

## Active plans

- `docs/PLAN-35-november-followups.md`: 2026-11-11 follow-ups (expression cards, admin history, cleanup, browser run, backup).
- `docs/PLAN-34-november-additions.md`: 3D world retired (`WORLD_RETIRED` in `src/lib/world-retired.ts`), draft retention, early read, heart button count, admin details (migration 021).
- `docs/PLAN-32-polling-schedule.md`: Pacific-time public polling and last-content retention during planned pauses.
- `docs/PLAN-31-display-efficiency.md` & `docs/PLAN-18-keep-forever-and-admin-details.md`: live, with Build logs.

## Check your work

- `npm run typecheck`, `npm test`, `npm run build`, `npm run test:e2e`; `npm run lint` has known debt (see `docs/HANDOFF.md`). Run `npm` and `npx` with `npm_config_cache=/tmp/npm-cache`.
- The default test browser has no WebGL 2; `tests/color-polish-scenes/peace-in-practice-heart3d.spec.ts` requests software WebGL.
- Use isolated synthetic records for local and deployed smoke tests. Report browser verification separately from physical TV or phone checks.

## Core guardrails

- **Production:** Pushing to `main` deploys to Vercel production (displayed on the church TV). Ship via feature branches (`feat/<area>-<subject>` or `fix/<area>-<subject>`) and PRs.
- **Worktrees & sibling repo:** Keep `$HOME/Projects/mothers-love` on `main`; place extra worktrees in `$HOME/Projects/mothers-love-worktrees/`. World art/film live in `$HOME/Projects/mothers-love-world`.
- **Shared Supabase (`cvuwdlmlukepwfffpgdu`):** Scope strictly to the `mothers_love` schema, `mothers_love_runtime` login, and `public.ml_*` bridge functions. Use targeted migrations in `database/` with strict TLS (never `db push`, resets, or schema-wide diffs).
- **Privacy:** Use synthetic data in prompts, Git, fixtures, screenshots, and logs; keep real recognitions and submitted names private.
- **Moderation:** Only bad language (and failed checks) holds a submission for review; no runtime AI.
- **TV & 3D world:** Read `docs/PROJECT-REFERENCE.md` before changing `/display`, `public/color-polish/`, or `/world`.
