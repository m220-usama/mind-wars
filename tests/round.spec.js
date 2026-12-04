// Plays one full solo game (human vs 1 bot, easy) in a headless browser and
// checks that it reaches the final screen with a consistent board.
// All network is blocked except the local static server, and the clock is
// faked so the 15 s question timers and the pauses run instantly.
const { test, expect } = require('@playwright/test');
const http = require('http');
const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, '..', 'src');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg' };

let server, base;
test.beforeAll(async () => {
  server = http.createServer((req, res) => {
    const p = path.join(SRC, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
    if (!p.startsWith(SRC) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' });
    fs.createReadStream(p).pipe(res);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${server.address().port}/`;
});
test.afterAll(() => server.close());

test('a full solo round reaches the final screen', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  // Firebase, analytics, fonts and the like are not needed for a solo game.
  await page.route('**/*', route => route.request().url().startsWith(base) ? route.continue() : route.abort());
  await page.addInitScript(() => localStorage.setItem('wy_lang', 'en'));
  await page.goto(base);
  await page.click('#aug'); // "Play as guest" on the welcome screen
  await page.waitForSelector('#go');
  // Fake the clock only once the menu is up, so the 15 s timers and pauses run instantly.
  await page.clock.install();
  await page.click('[data-b="1"]');
  await page.click('[data-l="easy"]');
  await page.click('#go');

  const state = () => page.evaluate(() => ({
    final: !!(S && S.final), round: S ? S.round : -1, phase: S ? S.phase : -1,
    owner: S ? S.owner.slice() : [], n: S ? S.owner.length : 0,
  }));

  let steps = 0, last = null;
  while (steps++ < 3000) {
    last = await state();
    if (last.final) break;
    // A question is open: answer with the first option.
    const opt = page.locator('.qcard .opt:not([disabled]):not(.gone)').first();
    if (await opt.count()) { await opt.click({ timeout: 2000 }).catch(() => {}); }
    else {
      // A region pick is open (claim or attack): pick the first offered region.
      const chip = page.locator('.bchips button[data-i]').first();
      if (await chip.count()) await chip.click({ timeout: 2000 }).catch(() => {});
    }
    await page.clock.runFor(700);
  }

  expect(errors, 'no uncaught page errors during the round').toEqual([]);
  expect(last.final, `game reached the final screen (stuck at round ${last.round}, phase ${last.phase})`).toBe(true);
  // Every region is either unowned (-1) or owned by one of the 2 players.
  expect(last.owner.every(o => o === -1 || o === 0 || o === 1)).toBe(true);
  expect(last.owner.filter(o => o >= 0).length).toBeGreaterThan(0);
});
