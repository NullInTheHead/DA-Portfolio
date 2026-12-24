// Run after the static build. Serve only the generated files under the real Pages prefix.
const assert = require("node:assert/strict");
const { createServer } = require("node:http");
const { readFile } = require("node:fs/promises");
const { extname, resolve, sep } = require("node:path");
const { chromium } = require("playwright");
const axe = require("axe-core");

const root = resolve(__dirname, "..");
const prefix = "/DA-Portfolio/";
const types = {
  ".html": "text/html; charset=utf-8",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".png": "image/png",
  ".pdf": "application/pdf",
  ".css": "text/css",
  ".js": "application/javascript",
};
const server = createServer(async (request, response) => {
  try {
    const path = new URL(request.url, "http://localhost").pathname;
    assert.ok(path.startsWith(prefix));
    const file = resolve(
      root,
      path.slice(prefix.length) + (path.endsWith("/") ? "index.html" : ""),
    );
    assert.ok(file.startsWith(root + sep) && types[extname(file)]);
    const content = await readFile(file);
    response.setHeader("Content-Type", types[extname(file)]);
    response.end(content);
  } catch {
    response.writeHead(404);
    response.end();
  }
});
async function audit(page, tag) {
  await page.addScriptTag({ content: axe.source });
  const errors = await page.evaluate(async () => {
    const scan = await window.axe.run({
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
    });
    return scan.violations.map((v) => [
      v.id,
      v.nodes.slice(0, 3).map((n) => [n.target, n.failureSummary]),
    ]);
  });
  assert.deepEqual(errors, [], tag + ": " + JSON.stringify(errors));
}
async function layout(page, width) {
  await page.setViewportSize({ width, height: 850 });
  const errors = await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((resolve) => requestAnimationFrame(resolve));
    const invalid = Array.from(
      document.querySelectorAll("a,button,select,h1,h2,article,figure,img"),
    )
      .filter((el) => {
        if (el.matches(".skip") || !el.getClientRects().length) return false;
        const b = el.getBoundingClientRect();
        return b.left < -1 || b.right > innerWidth + 1;
      })
      .map((el) => el.tagName + "." + el.className);
    if (document.documentElement.scrollWidth > innerWidth + 1) invalid.push("document");
    return invalid;
  });
  assert.deepEqual(errors, [], page.url() + " at " + width + "px: " + errors.join(", "));
}
async function showcase(page) {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.waitForSelector(".cinema");
    const start = await page.evaluate(() =>
      parseFloat(document.querySelector("#projects").style.getPropertyValue("--begin")),
    );
    const end = await page.evaluate(() =>
      parseFloat(document.querySelector("#projects").style.getPropertyValue("--finish")),
    );
    assert.ok(end > start);
    async function seek(t) {
      return page.evaluate(
        async (y) => {
          scrollTo({ top: y, behavior: "instant" });
          await new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(resolve)),
          );
          const stage = document.querySelector(".features").getBoundingClientRect();
          const card = document.querySelector(".feature:not([inert])");
          const active = card.getBoundingClientRect();
          const next = document.querySelector("#story-microinfer").getBoundingClientRect();
          return {
            name: card.id,
            top: active.top - stage.top,
            onScreen: active.bottom <= innerHeight + 1 && active.top > 0,
            progress: (next.top - stage.top) / stage.height,
            count: document.querySelectorAll(".feature:not([inert])").length,
            visible: document
              .elementFromPoint(stage.x + stage.width / 2, stage.y + stage.height / 2)
              ?.closest(".feature")?.id,
          };
        },
        start + t * (end - start),
      );
    }
    for (const [index, id] of ["visionguard", "microinfer", "ledgerlens"].entries()) {
      const result = await seek(index / 2);
      assert.equal(result.name, "story-" + id);
      assert.equal(result.count, 1);
      assert.equal(result.visible, result.name);
      assert.ok(result.onScreen && Math.abs(result.top) < 1, JSON.stringify(result));
      if (index === 0) {
        await page.locator("#split").focus();
        await page.keyboard.press("ArrowRight");
        assert.equal(
          await page.locator("#split").getAttribute("aria-valuetext"),
          (width === 1440 ? 33 : 34) + "% original image",
        );
        const mid = await seek(0.25);
        assert.ok(mid.progress > 0 && mid.progress < 1, JSON.stringify(mid));
      } else if (index === 1) {
        await page.click('[data-measure="perplexity"]');
        assert.match(await page.innerText(".weights output"), /33.76.*Lower is better/);
        await page.click('[data-measure="size"]');
        assert.match(await page.innerText(".weights output"), /69.73 MiB/);
      } else {
        await page.click('[data-payment="1"]');
        assert.match(await page.innerText(".invoice output"), /38 days later/);
        await page.click('[data-payment="0"]');
        assert.match(await page.innerText(".invoice output"), /Exact amount/);
      }
    }
    await page.locator('[data-scene="2"]').focus();
    await page.keyboard.press("Home");
    await page.waitForFunction(
      () => document.querySelector(".stage").dataset.active === "story-visionguard",
    );
    await seek(0);
  }
  await page.setViewportSize({ width: 1200, height: 570 });
  await page.waitForSelector("#projects:not(.cinema)");
  assert.equal(await page.locator(".feature:not([inert]) .example:visible").count(), 3);
  await layout(page, 1440);
}

async function check(browser, url) {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  const errors = [];
  page.setDefaultTimeout(35000);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  await page.goto(url);
  const rows = page.locator(".project-row:visible");
  const studies = await page
    .locator(".project-row h4 a")
    .evaluateAll((links) => links.map((a) => a.href));
  assert.equal(studies.length, 14);
  for (const width of [320, 360, 390, 560, 768, 820, 980, 1024, 1280, 1440])
    await layout(page, width);
  assert.equal(await page.locator("html").evaluate((el) => el.classList.contains("paused")), true);
  assert.equal(await page.evaluate(() => document.getAnimations().length), 0);
  for (const expected of ["Miss + refill", "Hit", "Hit", "Hit", "Miss + refill"]) {
    await page.click("#step");
    assert.ok((await page.innerText(".read-status")).endsWith(expected));
  }
  assert.match(await page.innerText(".read-status"), /0x0010.*Line 1.*Word 0/);
  await audit(page, "home desktop");
  await page.click(".motion");
  assert.ok(await page.evaluate(() => document.getAnimations().length > 0));
  await showcase(page);
  await page.click(".motion");
  assert.equal(await page.evaluate(() => document.getAnimations().length), 0);
  for (const [category, total] of [
    ["ml", 4],
    ["software", 4],
    ["systems", 3],
    ["data", 3],
  ]) {
    await page.click('[data-domain="' + category + '"]');
    assert.equal(await rows.count(), total);
    const choices = await rows.locator("h4 a").evaluateAll((links) => links.map((a) => a.href));
    assert.ok(choices.includes(await page.getAttribute("#random-study", "href")));
  }
  await page.selectOption("[name=type]", "Dashboard");
  assert.equal(await rows.count(), 2);
  await page.selectOption("[name=technology]", "Python");
  assert.equal(await rows.count(), 1);
  await page.selectOption("[name=status]", "Lab tested");
  assert.equal(await rows.count(), 0);
  assert.equal(await page.locator("#random-study").isVisible(), false);
  await page.click("#empty button");
  assert.equal(await rows.count(), 14);
  await layout(page, 390);
  await page.click(".burger");
  assert.equal(await page.locator("#nav").isVisible(), true);
  await page.keyboard.press("Escape");
  assert.equal(await page.locator("#nav").isVisible(), false);
  await page.click(".burger");
  await page.click('#nav a[href="#contact"]');
  assert.ok(page.url().endsWith("#contact"));
  await audit(page, "home mobile");
  console.log(
    "Passed home layouts, navigation, cache, filters, reduced motion and accessibility checks",
  );
  for (const target of [...studies, url + "404.html"]) {
    await page.goto(target);
    assert.equal(await page.locator("h1").count(), 1);
    await page.evaluate(async () => {
      await Promise.all(
        [...document.images].map((img) => {
          img.loading = "eager";
          return img.decode();
        }),
      );
    });
    for (const width of [320, 390, 768, 980, 1440]) await layout(page, width);
    if (target.includes("/visionguard/")) {
      const link = page.locator(".evidence a").first();
      await link.click();
      const photo = page.locator("dialog[open] img");
      await photo.waitFor();
      const original = await photo.getAttribute("src");
      await page.keyboard.press("ArrowRight");
      assert.notEqual(await photo.getAttribute("src"), original);
      await page.keyboard.press("Escape");
      assert.equal(await photo.isVisible(), false);
      assert.ok(await link.evaluate((a) => a === document.activeElement));
    }
    if (/visionguard|teamx|churn|404/.test(target)) await audit(page, target);
    console.log("Passed", target.slice(url.length));
  }
  assert.deepEqual(errors, []);
  await page.close();
}
async function main() {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  let browser;
  try {
    browser = await chromium.launch({
      channel: process.env.PORTFOLIO_BROWSER || undefined,
      headless: true,
    });
    await check(browser, "http://127.0.0.1:" + server.address().port + prefix);
  } finally {
    await browser?.close();
    server.close();
  }
}
main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
