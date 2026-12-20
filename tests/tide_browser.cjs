// Run with Playwright and a local Chromium browser. Test profiles never use player saves.
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_BIN || undefined,
    args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
  });
  const errors = [];
  try {
    const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    const url = pathToFileURL(path.resolve(process.argv[2] || 'tide/index.html')).href;
    await page.goto(url);
    await page.click('#playBtn');
    await page.click('#dialog .alt');
    await page.keyboard.press('e');
    await page.keyboard.down('j');
    await page.waitForFunction(() => game.total > 0);
    await page.keyboard.up('j');
    await page.evaluate(() => {
      for (let i = 0; i < 10 && phase === 'play'; i++) {
        use(2);
        use(0);
        for (let t = 0; t < 50 && phase === 'play'; t++) step(1 / 60);
      }
    });
    assert.equal(await page.evaluate(() => storyName), 'first');
    await page.click('#dialog .alt');
    await page.keyboard.press('b');
    await page.click('#buy0');
    await page.click('#launch');
    await page.reload();
    await page.click('#playBtn');
    assert.deepEqual(await page.evaluate(() => [game.chapter, game.levels[0]]), [1, 1]);
    // From here use fixture positions and fixed steps to cover both routes quickly.
    const checkpoint = await page.evaluate(() => {
      for (let i = 0; i < 3; i++) {
        hero.copy(markers[i].g.position);
        vel.setScalar(0);
        for (let n = 0; n < 60 && phase === 'play'; n++) step(1 / 60);
        finishPage();
      }
      if (storyName !== 'route') throw Error('three signals');
      return localStorage.getItem(key);
    });
    for (const route of ['hospital', 'pump']) {
      await page.evaluate((s) => localStorage.setItem(key, s), checkpoint);
      // pagehide saves the live game. Restore inside this document before continuing.
      await page.evaluate(
        ({ s, route }) => {
          stored = JSON.parse(s);
          start();
          finishPage(route);
          finishPage();
          if (game.decision !== route || game.chapter !== 2) throw Error('route');
          for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 4; j++) damage(add(0, 1, 1), 2);
            objects = objects.filter((o) => o.hp > 0);
            hero.copy(markers[i].g.position);
            vel.setScalar(0);
            for (let t = 0; t < 120 && phase === 'play'; t++) {
              step(1 / 60);
              if (tuning && Math.abs(Math.sin(tuneTimer * 2.55)) < 0.22) use(0);
            }
            if (storyName !== 'relay' + i) throw Error('relay tuning');
            finishPage();
          }
          if (storyName !== 'storm') throw Error('storm');
          finishPage();
          for (const o of objects) if (o.k === 7) damage(o, 9);
          objects = objects.filter((o) => o.hp > 0);
          hero.copy(markers[1].g.position);
          vel.setScalar(0);
          for (let j = 0; j < 65 && phase === 'play'; j++) step(1 / 60);
          if (storyName !== 'blackbox') throw Error('blackbox');
          finishPage();
          finishPage();
          hero.set(0, 0, 1);
          for (let i = 0; i < 18; i++) {
            hitBoss = 0;
            hit(3.5, 3);
          }
          if (bossShield !== 2) throw Error('boss stage two');
          save();
        },
        { s: checkpoint, route },
      );
      await page.reload();
      await page.click('#playBtn');
      assert.equal(await page.evaluate(() => bossShield), 2);
      const end = route === 'pump' ? 'sealed' : 'bridge';
      const result = await page.evaluate((end) => {
        for (const m of shieldPosts) {
          hero.copy(m.position);
          hit(3.4, 11);
        }
        hero.set(0, 0, 1);
        for (let i = 0; i < 22; i++) {
          hitBoss = 0;
          hit(3.5, 3);
        }
        step(1 / 60);
        if (storyName !== 'ending') throw Error('ending');
        finishPage(end);
        finishPage();
        resume();
        return [game.chapter, game.end, bridge.visible, garden.visible, phase];
      }, end);
      assert.deepEqual(result, [5, end, end === 'bridge', end === 'sealed', 'play']);
    }
    await page.evaluate(() => {
      for (let i = 0; i < 180; i++) add(0, 2, 3);
      drawCargo();
      save();
    });
    await page.reload();
    await page.click('#playBtn');
    assert.ok(await page.evaluate(() => batches[0].count >= 180));
    await page.keyboard.press('Escape');
    const t = await page.evaluate(() => game.elapsed);
    await page.waitForTimeout(160);
    assert.equal(await page.evaluate(() => game.elapsed), t);
    assert.deepEqual(errors, []);
    console.log(
      'Tide browser PASS: input, upgrades, both routes, relays, boss reload, both endings, pile, pause.',
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
