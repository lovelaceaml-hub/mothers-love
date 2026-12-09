# Mother's Love TV V6 prototype

The self-contained V6 TV prototype that the live TV renderer (`public/color-polish/`) was built from. It is a design record, not part of the app: nothing in `src/` or `public/` reads it, and deploys leave it out (`.vercelignore`).

- `Mothers_Love_TV_Prototype_v6.html`: 7,000,745 bytes, SHA-256 `9fd625cea86eebd6d8cf342b375cb86b65bb9466ec49726d55e208f78707d45e`.
- `color-polish.css`: the color pass reviewed on top of it.
- Read only by the one-off review scripts `scripts/review/build-color-prototype.mjs` and `scripts/review/check-color-boundary.mjs`.

The `/api/tv-v6` route that served this file with a color pass was removed on 2026-12-09; nothing linked to it.

## Preview

Open the raw HTML in a desktop browser. All images, scripts and the heart mesh are embedded; no build, server, account or external files are needed. GitHub's file viewer shows source rather than running it.

It opens to Welcome. Use the left navigation to select a scene, Start guided tour for the ordinary rotation, and TV view or F for the display. Escape returns; arrow keys select scenes. New arrival +1, Group +10 and Queue +12 demonstrate arrival events. The two style menus select the six single entrances and five group choreographies.

All recognition names, messages, counts and likes are fictional.
