# Plants

A weekly watering checklist for one household, used mostly on an iPhone from a Home Screen icon. The README covers the files, stickers and hosting.

## Rules

- This repo and its `data` branch are public. Keep personal details, transcripts and keys out of code, notes, commits and issues.
- Prefer free options. Ask before adding anything that costs money.
- Plant numbers are written on the pots' stickers and used in notes, so never renumber. The list runs from 1 to 20 in walking order. The owner had them flipped once, in December 2026 (new = 21 - old), so older commits use the old numbers.
- Plants not due are faded, not hidden, and can still be checked off.
- The plant drawings have no faces, on purpose.

## How it works

- No framework, build step or dependencies: plain ES modules in `public/`, Vercel functions in `api/`.
- A push to `main` deploys to production. Run `npm test` first.
- `log.json` on the `data` branch holds `{weeks: {"YYYY-MM-DD": {plants: {"2": "watered" | "skipped" | ""}, note}}}`, keyed by Sunday. The app commits to it, so fetch before editing and keep existing weeks. That branch must never deploy.
- To read the log: `git fetch origin data && git show origin/data:log.json`.
- The page keeps unsaved edits in `localStorage` and retries. `api/log.js` merges them, so two devices can save at once.
- `due()` in `public/plants.js` counts weeks from January 3, 2027. The tests pin its dates, including the April and October switches.
- Vercel Authentication must stay on "All Deployments". "Standard Protection" leaves the custom domain open, and the API has no other lock. It also blocks anything fetched without the sign-in cookie, such as Home Screen icons.
- `art/draw.py` generates `public/art.js`. Edit the script, not the output.

## Plant care

- Sticker colors and water amounts are estimates from a video, meant to be tuned from the log. Often skipped as damp: move to a less frequent color. Bone dry before its day: move up.
- `cup` in `plants.js` marks a pot with no drainage hole and gives its water limit. Plant 1 probably has a hole, but that is unconfirmed.
