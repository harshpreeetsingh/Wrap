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
    for (let width of [390, 1280]) {
      let p = await b.newPage({ viewport: { width, height: 860 } });
      p.setDefaultTimeout(4500);
      p.on("pageerror", (e) => console.error(e.message));
      const check = async (name) => {
        assert(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          name,
        );
        if (width === 1280) {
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
      await p.close();
    }
  } finally {
    servers.forEach((s) => s.kill());
    await b?.close();
  }
})();
