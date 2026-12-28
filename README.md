# plants

A Sunday checklist for 20 houseplants. Plants due that week are solid, the rest are faded.

- `public/`: the page. The plant list and schedule are in `plants.js`.
- `api/log.js`: reads and saves check-offs and notes.
- `api/voice.js`: turns a recording into check-offs and notes to review. Recordings and transcripts are not stored.
- `art/draw.py`: draws the plant pictures into `public/art.js` and the Home Screen icon into `art/icon.svg`.
- `art/icon.svg`: the Home Screen icon, plant 3. `node art/icon.js` renders it to `public/icon.png`. iPhones load it from this repo's `main` branch on GitHub, because the site's own copy is behind the sign-in.
- `test/page.test.js`: runs the page and server code against a pretend GitHub and Groq. Needs Playwright: `npm test`.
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
- **`GROQ_API_KEY`:** for voice. Not set yet, so the Talk button says voice isn't set up.

Both keys belong in Vercel's environment variables, never in this repo.
