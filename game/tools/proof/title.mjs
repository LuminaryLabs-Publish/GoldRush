// Run from game/ against vite preview or a deployed release.
import assert from "node:assert/strict";
import { chromium } from "playwright";
const url =
  process.env.URL ||
  process.env.GOLDRUSH_PUBLIC_URL ||
  "http://localhost:4173/GoldRush/";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ["--enable-unsafe-swiftshader", "--disable-dev-shm-usage"],
});
const errors = [];
const sizes = [
  [1200, 708],
  [390, 844],
  [844, 390],
  [768, 1024],
  [320, 568],
];
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 708 },
    reducedMotion: "no-preference",
  });
  page.setDefaultTimeout(60000);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 240));
  });
  page.on("request", (r) => {
    if (r.url().includes("claim.webp"))
      errors.push("Old title asset requested");
  });
  const state = () => page.evaluate(() => window.GoldRushHost.getState());
  const click = (a) => page.locator("[data-action=" + a + "]").click();
  const ready = () =>
    page.waitForFunction(
      () => window.GoldRushHost?.getState().graphics.titleTime > 0,
    );
  await page.goto(url);
  await ready();
  const one = await state();
  assert.equal(one.screen, "start");
  assert(one.graphics.triangles > 1000);
  const capture = () => page.locator("#world").screenshot({ timeout: 30000 });
  const first = await capture();
  await page.waitForFunction(
    (t) => GoldRushHost.getState().graphics.titleTime > t + 0.65,
    one.graphics.titleTime,
  );
  assert(!(await capture()).equals(first), "Static title canvas");
  const two = await state();
  assert.equal(two.simulation, one.simulation);
  assert.equal(two.phase, "lobby");
  assert.equal(two.time, one.time);
  assert.equal(two.bank, one.bank);
  assert.deepEqual(two.players, one.players);
  assert.equal(two.music, false);
  console.log("Live canvas, no unsolicited audio or match progress");
  const timings = () =>
    page.evaluate(() =>
      ["h1 span:first-child", "h1 span:last-child", ".actions"].map((s) => {
        const css = getComputedStyle(document.querySelector(s));
        return [
          css.animationName,
          parseFloat(css.animationDelay),
          parseFloat(css.animationDuration),
        ];
      }),
    );
  assert.deepEqual(await timings(), [
    ["strike-gold", 0, 0.52],
    ["strike-rush", 0.35, 0.36],
    ["drop-ticket", 0.47, 0.46],
  ]);
  await click("intro");
  assert.deepEqual(await timings(), [
    ["strike-gold", 1.3167, 1.0167],
    ["strike-rush", 2.2167, 0.5],
    ["drop-ticket", 2.6833, 1.2167],
  ]);
  await page.waitForFunction(() => {
    const a = GoldRushHost.getState().audio;
    return a.shot && a.intro;
  });
  assert.equal((await state()).music, false);
  await page.keyboard.press("Escape");
  await page.waitForFunction(
    () => !GoldRushHost.getState().audio.intro && GoldRushHost.getState().music,
  );
  await click("intro");
  await page.waitForFunction(() => GoldRushHost.getState().audio.intro);
  await click("intro");
  assert.equal((await state()).audio.intro, false);
  console.log(
    "Original replay, CSS beats, shot decode, Escape, skip and score recovery",
  );
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await page.waitForFunction(
      () =>
        Math.abs(
          document.querySelector("#world").width /
            document.querySelector("#world").height -
            innerWidth / innerHeight,
        ) < 0.02,
    );
    const clipped = await page.evaluate(() =>
      [...document.querySelectorAll(".title button")]
        .filter((el) => {
          const r = el.getBoundingClientRect(),
            hit = document.elementFromPoint(
              r.x + r.width * 0.5,
              r.y + r.height * 0.5,
            );
          return (
            r.x < 0 ||
            r.y < 0 ||
            r.right > innerWidth + 1 ||
            r.bottom > innerHeight + 1 ||
            !el.contains(hit)
          );
        })
        .map((el) => el.dataset.action),
    );
    assert.deepEqual(
      clipped,
      [],
      width + "x" + height + " menu hit targets: " + clipped,
    );
    console.log("Controls reachable", width, height);
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await click("settings");
  await page.locator("#mute").check();
  await click("home");
  await page.waitForFunction(
    () => GoldRushHost.getState().graphics.titleTime === 0,
  );
  await click("intro");
  await page.waitForTimeout(1250);
  const still = await state();
  assert.equal(still.graphics.titleTime, 0);
  assert(still.audio.muted && !still.music && !still.audio.intro);
  assert((await timings()).every(([name]) => name === "none"));
  await click("intro");
  await click("settings");
  await page.locator("#mute").uncheck();
  await page.setViewportSize({ width: 920, height: 580 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await click("home");
  await ready();
  await click("play-title");
  await page.waitForFunction(
    () => GoldRushHost.getState().graphics.titleTime === null,
  );
  assert.equal((await state()).screen, "lobby");
  console.log("Reduced motion, mute, re-entry and lobby handoff");
  await page.reload();
  await ready();
  await click("play-title");
  await page.waitForFunction(() => GoldRushHost.getState().audio.voice);
  assert.deepEqual(errors, []);
  console.log("Fresh entry voice, no browser or shader errors");
} finally {
  await browser.close();
}
