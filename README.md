# plant-watering

A Sunday checklist for 20 houseplants. Plants due that week are solid, the rest are faded.

- `index.html`: the whole page. The plant list (sticker color, water amount, tips) and the schedule are at the top of its script.
- `art/draw.py`: draws the plant pictures and writes them into `index.html`.
- `test/page.test.js`: prints schedule dates and check-off results from a browser run. Needs Playwright: `node test/page.test.js`.
- `notes/`: weekly notes, one file per Sunday.

| Sticker | October to March | April to September |
|---|---|---|
| Green | Every Sunday | Every Sunday |
| Yellow | Every 2 weeks | Every Sunday |
| Red | Every 4 weeks | Every 2 weeks |

The live page is a private Claude artifact: https://claude.ai/artifact/A5T9aTeurDi5FEs36Sq3Ue. Its check-offs and notes are stored with the artifact, not in this repo. Opened from here, the page keeps them only in that browser. Changes to `index.html` don't reach the live page until it is updated there.
