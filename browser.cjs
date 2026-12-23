const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  { spawn } = require("child_process");
(async () => {
  const servers = [
    spawn("python3", ["-m", "http.server", "8421", "--bind", "127.0.0.1"]),
  ];
  let b;
  try {
    b = await chromium.launch({ channel: "chrome" });
    for (let width of [320, 390, 768, 1280]) {
      let p = await b.newPage({ viewport: { width, height: 860 } });
      p.setDefaultTimeout(4500);
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      const check = async (name) => {
        assert(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          name,
        );
        if (process.env.UPDATE_PREVIEWS && width === 1280) {
          await p.waitForTimeout(600);
          await p.screenshot({ path: "preview.png" });
        }
        console.log(name, width, "fit");
      };
      await p.goto("http://127.0.0.1:8421");
      await check("Wrap");
      await p.click("#create");
      for (const el of await p
        .locator("#editor input:not([name=period])")
        .all())
        await el.fill(
          (await el.getAttribute("name")) === "app" ? "Maps" : "12",
        );
      await p.click("#fields button");
      await p.locator("dialog").waitFor({ state: "hidden" });
      await p.reload();
      assert.match(await p.innerText("#edition"), /ARCHIVE/);
      await p.click("#duo");
      await p.fill("[name=app]", "Maps");
      await p.fill("[name=photos]", "22");
      await p.click("#fields button");
      assert.match(await p.getAttribute("canvas", "aria-label"), /34/);
      let dl = p.waitForEvent("download");
      await p.click("#save");
      assert((await dl).suggestedFilename().endsWith(".png"));
      await p.click("#create");
      await p.selectOption("[name=kind]", "Yearly");
      await p.fill("[name=app]", "Music");
      await p.fill("[name=minutes]", "51");
      await p.click("#fields button");
      await p.locator("dialog").waitFor({ state: "hidden" });
      assert.equal(await p.locator("#steps i").count(), 2);
      await p.keyboard.press("ArrowRight");
      assert.match(await p.getAttribute("canvas", "aria-label"), /51m/);
      await p.click("#archive");
      assert.equal(await p.getByText(/^View /).count(), 2);
      p.once("dialog", (d) => d.accept());
      await p
        .getByText(/^Delete /)
        .first()
        .click();
      await p.reload();
      assert.match(await p.innerText("#edition"), /ARCHIVE/);
      await p.evaluate(() => localStorage.setItem("wrap.archive.1", "broken"));
      await p.reload();
      assert.equal(await p.locator("[role=alert]").count(), 1);
      assert.equal(
        await p.evaluate(() => localStorage.getItem("wrap.archive.1")),
        "broken",
      );
      assert.deepEqual(errors, []);
      await p.close();
    }
  } finally {
    servers.forEach((s) => s.kill());
    await b?.close();
  }
})();
