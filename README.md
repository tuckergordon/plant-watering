# plant-watering

A Sunday checklist for 20 houseplants. Plants due that week are solid, the rest are faded.

- `index.html`: the whole page. The plant list (sticker color, water amount, tips) and the schedule are at the top of its script.
- `art/draw.py`: draws the plant pictures and writes them into `index.html`.
- `test/page.test.js`: runs the page against a pretend GitHub. Needs Playwright: `node test/page.test.js`.
- `log.json` on the [`data` branch](../../blob/data/log.json): every week's check-offs and notes. It has its own branch so that saving doesn't rebuild the site.

| Sticker | October to March | April to September |
|---|---|---|
| Green | Every Sunday | Every Sunday |
| Yellow | Every 2 weeks | Every Sunday |
| Red | Every 4 weeks | Every 2 weeks |

## Site

GitHub Pages serves the `main` branch at https://tuckergordon.github.io/plant-watering/, so a push to `main` updates it.

To save from a device, open "Connect this device to GitHub" at the bottom of the page and paste a fine-grained access token limited to this repo, with Contents set to "Read and write". The token stays in that browser. Never commit one here. Without a token the page still works, but check-offs stay on that device.
