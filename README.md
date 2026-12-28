# plants

A Sunday checklist for 20 houseplants. Plants due that week are solid, the rest are faded.

- `public/`: the page. The plant list and schedule are in `plants.js`.
- `api/log.js`: reads and saves check-offs and notes.
- `api/voice.js`: turns a recording into check-offs and notes to review. Recordings and transcripts are not stored.
- `art/draw.py`: draws the plant pictures into `public/art.js`.
- `art/icon.webp`: the Home Screen icon, plant 18. `node art/icon.js` shrinks it to `public/icon.png`. iPhones load it from this repo's `main` branch on GitHub, because the site's own copy is behind the sign-in.
- `test/page.test.js`: runs the page and server code against a pretend GitHub and AI Gateway. Needs Playwright: `npm test`.
- `log.json` on the [`data` branch](../../blob/data/log.json): every week's check-offs and notes. It has its own branch so that saving doesn't redeploy the site.

This repo is public, so keep private details out of the notes and the code.

| Sticker | October to March | April to September |
|---|---|---|
| Green | Every Sunday | Every Sunday |
| Yellow | Every 2 weeks | Every Sunday |
| Red | Every 4 weeks | Every 2 weeks |

## Site

Vercel deploys `main` to https://plants.tuckergordon.dev.

- **Sign-in:** Deployment Protection → Vercel Authentication → All Deployments. The API has no other lock, so this must stay on.
- **`GITHUB_TOKEN`:** a fine-grained token limited to this repo, with Contents set to "Read and write".
- **Voice:** runs through Vercel's AI Gateway and needs no key. The deployment signs in with its own OIDC token, so OIDC must stay on in the project settings. It uses the free monthly credit, which Vercel unlocks only once a card is on file. Buying credits ends the free credit, so don't. The two models are named at the top of `api/voice.js`.

The token belongs in Vercel's environment variables, never in this repo.
