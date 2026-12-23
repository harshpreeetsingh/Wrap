function stories(d, friend) {
  const metrics = [
    "minutes",
    "opens",
    "reinstalls",
    "deletes",
    "photos",
    "removed",
    "places",
    "hotspots",
    "unlocks",
    "installs",
  ];
  const valid = (n) => Number.isSafeInteger(n) && n >= 0 && n <= 9999999;
  if (
    !/^\d{4}(-(0[1-9]|1[0-2]))?$/.test(d.period) ||
    typeof d.app !== "string" ||
    !d.app.trim() ||
    d.app.length > 22 ||
    !valid(d.minutes) ||
    metrics.some((k) => d[k] != null && !valid(d[k]))
  )
    throw Error("Check your totals");
  const annual = d.period.length === 4;
  const type =
    d.places >= 10
      ? "Explorer"
      : d.photos >= 100
        ? "Archivist"
        : d.hotspots > 5
          ? "Connector"
          : d.reinstalls
            ? "Remixer"
            : "Curator";
  const time = Math.floor(d.minutes / 60) + "h " + (d.minutes % 60) + "m";
  let cards = [
    [
      "THE COVER",
      type,
      "Your " + (annual ? "year" : "month") + " in one word.",
    ],
    [
      "ON REPEAT",
      d.opens == null ? time : d.opens.toLocaleString(),
      d.opens == null
        ? "Time spent in " + d.app + "."
        : "Times you opened " + d.app + ". " + time + " in its orbit.",
    ],
  ];
  function add(name, n, body, extra, extraBody) {
    if (n != null)
      cards.push([
        name,
        n.toLocaleString(),
        body + (extra != null ? " " + extra + " " + extraBody : ""),
      ]);
    else if (extra != null)
      cards.push([name, extra.toLocaleString(), extraBody]);
  }
  add(
    "THE COMEBACK",
    d.reinstalls,
    d.app + " reinstalls." + (d.reinstalls ? " Cue the reunion tour." : ""),
    d.deletes,
    "uninstalls of " + d.app + ".",
  );
  add(
    "CAMERA ROLL",
    d.photos,
    "Photos taken.",
    d.removed,
    "photos deleted. A little editing is part of the process.",
  );
  add("PASSPORT", d.places, "Places visited.", d.hotspots, "hotspot sessions.");
  add(
    "FIRST LOOK",
    d.unlocks,
    "Phone unlocks.",
    d.installs,
    "new apps joined the cast.",
  );
  if (friend) {
    if (!valid(friend.photos) || !friend.app.trim() || !valid(d.photos))
      throw Error("Both photo counts are required");
    cards.push([
      "DUO EDITION",
      String(d.photos + friend.photos),
      "Photos between you." +
        (friend.app.trim().toLowerCase() === d.app.trim().toLowerCase()
          ? " Both on repeat with " + d.app + "."
          : " Two different app eras."),
    ]);
  }
  return cards;
}
if (typeof module !== "undefined") module.exports = stories;
