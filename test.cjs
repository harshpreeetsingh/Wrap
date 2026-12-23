const stories = require("./story.js"),
  assert = require("node:assert/strict");
let row = {
  period: "2026-10",
  app: "Maps",
  minutes: 40,
  opens: 20,
  unlocks: 24,
  installs: 5,
  reinstalls: 2,
  deletes: 2,
  photos: 10,
  removed: 0,
  places: 2,
  hotspots: 1,
};
assert.equal(stories(row).length, 6);
assert.equal(stories({ ...row, period: "2026" }, row)[6][1], "20");
assert.throws(() => stories({ ...row, period: "2026-13" }));
assert.throws(() => stories({ ...row, minutes: -1 }));
const sparse = { app: "Maps", period: "2026", minutes: 30 };
assert.equal(stories(sparse).length, 2);
assert.equal(stories({ ...sparse, photos: 0 }).length, 3);
assert.throws(() => stories({ ...sparse, minutes: null }));
assert.throws(() => stories({ ...sparse, photos: 1.5 }));
assert.throws(() => stories({ ...sparse, app: "  " }));
assert.throws(() => stories(row, { app: "Maps", photos: -1 }));
