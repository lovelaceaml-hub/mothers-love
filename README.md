# The Words of Mother's Love

A live appreciation campaign: people share recognitions on a public page, administrators review them, and a TV in the church shows them. Live at https://mothers-love.vercel.app. A push to `main` deploys production; the current state and rollback are in [docs/HANDOFF.md](docs/HANDOFF.md).

## Quick links

- **Website:** [Live recognitions](https://mothers-love.vercel.app), [Share a recognition](https://mothers-love.vercel.app/recognize), [Expression guide](https://mothers-love.vercel.app/expressions).
- **TV:** [TV display](https://mothers-love.vercel.app/display), opens directly without a code; [kiosk mode](https://mothers-love.vercel.app/display?kiosk=1) for a dedicated screen; the [Live Recognitions screen](https://mothers-love.vercel.app/display?scene=live-feed).
- **Admin:** [Sign in](https://mothers-love.vercel.app/admin/login) with email and password, no authenticator; [Display Studio](https://mothers-love.vercel.app/admin/display).
- **3D world:** retired for now; `/world` opens the home page, and one switch in `src/lib/world-retired.ts` brings it back.
- **Source:** [private repository](https://github.com/lovelaceaml-hub/mothers-love), production branch `main`. **Deployments:** [Vercel project](https://vercel.com/lvzion/mothers-love).
- **Storage:** [The Words of Mother's Love in Drive](https://drive.google.com/drive/folders/1JBeoaxaZ9ZMTIFMSmlKT5jn9rcdysnmw) (`My Drive/Projects/Mother's Love/The Words of Mother's Love`): run evidence, verification captures and finished media, including the campaign commercial.

## Documents

| Document | What it holds |
| --- | --- |
| [docs/HANDOFF.md](docs/HANDOFF.md) | The current state, rollback, database status and open items |
| [docs/CONTRACT.md](docs/CONTRACT.md) | The product rules and the HTTP interface |
| [docs/PROJECT-REFERENCE.md](docs/PROJECT-REFERENCE.md) | How it is built, deploy and Git rules, checks |
| [docs/HISTORY.md](docs/HISTORY.md) | Every release, newest first, and every plan |
| [docs/USER-MANUAL.md](docs/USER-MANUAL.md) | How people use the site, the admin and the TV |
| [docs/HARDWARE-CHECKS.md](docs/HARDWARE-CHECKS.md) | The checks only Anthony can do on the real TV and phone |
| [AGENTS.md](AGENTS.md) | The short brief for coding agents |

Live personal recognitions never belong in this repository; code and fictional fixtures only. Existing database resources outside the campaign namespace are protected.
