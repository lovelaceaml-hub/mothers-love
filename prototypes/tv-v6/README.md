# Mother's Love TV V6 prototype

`Mothers_Love_TV_Prototype_v6.html` is the approved, self-contained V6 TV prototype from the September 10 design review (7,000,745 bytes, SHA-256 `9fd625cea86eebd6d8cf342b375cb86b65bb9466ec49726d55e208f78707d45e`). It is design evidence: keep it byte for byte. All names, messages, counts and likes in it are fictional.

What reads it:

- `/api/tv-v6` serves it with the latest reviewed color pass (`src/app/api/tv-v6/route.ts`, `next.config.ts` traces the file into that function).
- `scripts/review/build-color-prototype.mjs` derives the offline color review build from it and `color-polish.css`; `scripts/review/check-color-boundary.mjs` checks that build against it. Both refuse a file whose hash differs.
- `scripts/review/extract-home-art.mjs` extracted `public/home-art/` from it, with the same hash check.

To look at it, open the HTML in a desktop browser: images, scripts and the heart mesh are embedded, so it needs no server or network. The left navigation selects a scene, Start guided tour plays the rotation, TV view (or F) shows the display, Escape returns, and the arrival buttons demonstrate single, group and queued entrances.
