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
