function stories(d, friend) {
  const names = [
    "minutes",
    "opens",
    "unlocks",
    "installs",
    "reinstalls",
    "deletes",
    "photos",
    "removed",
    "places",
    "hotspots",
  ];
  if (
    !/^\d{4}(-(0[1-9]|1[0-2]))?$/.test(d.period) ||
    !d.app.trim() ||
    names.some((k) => !Number.isInteger(d[k]) || d[k] < 0 || d[k] > 9999999)
  )
    throw Error("Check your totals");
  let type =
    d.places >= 10
      ? "Explorer"
      : d.photos >= 100
        ? "Archivist"
        : d.hotspots > 5
          ? "Connector"
          : d.reinstalls
            ? "Remixer"
            : "Curator";
  let cards = [
    [
      "THE COVER",
      type,
      "Your " + (d.period.length === 4 ? "year" : "month") + " in one word.",
    ],
    [
      "ON REPEAT",
      d.opens.toLocaleString(),
      "Times you opened " +
        d.app +
        ". " +
        Math.floor(d.minutes / 60) +
        "h " +
        (d.minutes % 60) +
        "m in its orbit.",
    ],
    [
      "THE COMEBACK",
      String(d.reinstalls),
      d.app +
        " reinstalls. " +
        d.deletes +
        " uninstalls." +
        (d.reinstalls ? " Cue the reunion tour." : ""),
    ],
    [
      "CAMERA ROLL",
      String(d.photos),
      "Photos taken. " +
        d.removed +
        " deleted. A little editing is part of the process.",
    ],
    [
      "PASSPORT",
      String(d.places),
      "Places visited. " + d.hotspots + " hotspot sessions along the way.",
    ],
    [
      "FIRST LOOK",
      d.unlocks.toLocaleString(),
      "Phone unlocks. " + d.installs + " new apps joined the cast.",
    ],
  ];
  if (friend)
    cards.push([
      "DUO EDITION",
      String(d.photos + friend.photos),
      "Photos between you." +
        (friend.app.trim().toLowerCase() === d.app.trim().toLowerCase()
          ? " Both on repeat with " + d.app + "."
          : " Two different app eras."),
    ]);
  return cards;
}
if (typeof module !== "undefined") module.exports = stories;
