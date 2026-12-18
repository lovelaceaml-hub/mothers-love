# The Words of Mother's Love

Shared defaults: `~/.claude/INSTRUCTIONS.md`

## Read first

- `docs/HANDOFF.md`: what is live, rollback, database status, open items.
- `docs/PROJECT-REFERENCE.md`: deploy and Git rules, database rules, reads and polling, home, form, admin, the TV renderer, the retired 3D world, checks.
- `docs/CONTRACT.md`: the product rules and the HTTP interface.
- `docs/HISTORY.md`: every release and plan, newest first.

## Active plans

None. Every plan up to 35 is finished; the next new plan takes 36 (`docs/PLAN-36-<subject>.md`).

## Check your work

- Node 24; run `npm` and `npx` with `npm_config_cache=/tmp/npm-cache`. Checks tied to the change: `npm run typecheck`, `npm run lint` (zero problems since 2026-12-09), `npm run build`, and the touched test files. Complete suites (`npm test`, `npm run test:e2e`) need Anthony's explicit approval for that run.
- Browser journeys that wait for a refresh pass only inside the Pacific fast windows unless they install a clock (see `docs/PROJECT-REFERENCE.md`, Checks). The default test browser has no WebGL 2; `tests/color-polish-scenes/peace-in-practice-heart3d.spec.ts` requests software WebGL.
- Use isolated synthetic records for local and deployed smoke tests. Report browser verification separately from physical TV or phone checks.

## Core guardrails

- **Production:** Pushing to `main` deploys to Vercel production (displayed on the church TV). Ship via feature branches (`feat/<area>-<subject>` or `fix/<area>-<subject>`) and pull requests.
- **Worktrees and sibling repo:** Keep `$HOME/Projects/mothers-love` on `main`; place extra worktrees in `$HOME/Projects/mothers-love-worktrees/`. World art and film live in `$HOME/Projects/mothers-love-world`.
- **Shared Supabase (`cvuwdlmlukepwfffpgdu`):** Scope strictly to the `mothers_love` schema, `mothers_love_runtime` login, and `public.ml_*` bridge functions. Use targeted migrations in `database/` with strict TLS (never `db push`, resets, or schema-wide diffs).
- **Privacy:** Use synthetic data in prompts, Git, fixtures, screenshots, and logs; keep real recognitions and submitted names private.
- **Moderation:** Only bad language (and failed checks) holds a submission for review; no runtime AI.
- **TV and 3D world:** Read `docs/PROJECT-REFERENCE.md` before changing `/display`, `public/color-polish/`, or `/world`.
