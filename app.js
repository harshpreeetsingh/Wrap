const $ = (s) => document.querySelector(s),
  c = $("canvas"),
  ctx = c.getContext("2d"),
  modal = $("dialog");
let now = new Date(),
  last = new Date(now.getFullYear(), now.getMonth(), 0),
  month =
    last.getFullYear() + "-" + String(last.getMonth() + 1).padStart(2, "0");
const key = "wrap.archive.1",
  db = Object.create(null);
let archiveError = false;
function banner(message) {
  const notice = document.createElement("p");
  notice.setAttribute("role", "alert");
  notice.textContent = message;
  document.querySelector("header").after(notice);
}
let snapshot;
try {
  snapshot = localStorage.getItem(key);
  const saved = JSON.parse(snapshot ?? "{}");
  if (!saved || Array.isArray(saved) || typeof saved !== "object")
    throw Error();
  for (const [period, d] of Object.entries(saved)) {
    if (period !== d.period) throw Error();
    stories(d);
    db[period] = d;
  }
} catch {
  archiveError = true;
  banner(
    "Archive unavailable. Existing data will be preserved. Check this browser’s storage settings.",
  );
}
function commit(period, entry) {
  try {
    if (archiveError || localStorage.getItem(key) !== snapshot) throw Error();
    const draft = { ...db };
    if (entry) draft[period] = entry;
    else delete draft[period];
    const json = JSON.stringify(draft);
    localStorage.setItem(key, json);
    snapshot = json;
    if (entry) db[period] = entry;
    else delete db[period];
    return true;
  } catch {
    alert(
      "Could not save changes. Check storage or reload if another tab has changed this archive.",
    );
    return false;
  }
}
let demo = {
  period: month,
  app: "Instagram",
  minutes: 1400,
  opens: 732,
  unlocks: 941,
  installs: 17,
  reinstalls: 4,
  deletes: 4,
  photos: 387,
  removed: 61,
  places: 12,
  hotspots: 7,
};
let data = db[Object.keys(db).sort().pop()] || demo,
  index = 0,
  timer,
  friend = null;
const labels = {
  app: "Featured app",
  minutes: "Minutes in this app",
  opens: "Opens",
  unlocks: "Phone unlocks",
  installs: "New apps installed",
  reinstalls: "Reinstalls",
  deletes: "Uninstalls",
  photos: "Photos taken",
  removed: "Photos deleted",
  places: "Places visited",
  hotspots: "Hotspot sessions",
};
function draw() {
  const cards = stories(data, friend),
    [category, value, description] = cards[index];
  $("#edition").textContent =
    (data === demo ? "SAMPLE • " : "ARCHIVE • ") + data.period;
  $("#caption").textContent =
    data === demo
      ? "A sample edition. Enter your own totals to make a private story on this device."
      : "Your " + cards.length + "-card edition. Saved in this browser.";
  $("#nextDrop").textContent =
    "NEXT DROP   /   " +
    new Date(now.getFullYear(), now.getMonth() + 1, 1)
      .toLocaleDateString("en", { day: "numeric", month: "long" })
      .toUpperCase();
  $("#steps").innerHTML = cards
    .map((_, i) => (i <= index ? "<i class=seen></i>" : "<i></i>"))
    .join("");
  c.setAttribute("aria-label", [category, value, description].join(". "));
  const bg = [
    "#d4fa65",
    "#b3a6ff",
    "#ff9976",
    "#fff0da",
    "#88d5ff",
    "#ffbcec",
    "#cdffc9",
  ][index];
  $("#duo").hidden = data.photos == null;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1620);
  ctx.save();
  ctx.translate(540, 520);
  let seed =
    Number(data.period.replace("-", "")) +
    data.opens +
    data.places * 7 +
    (friend && category === "DUO EDITION" ? friend.photos : 0);
  ctx.rotate(index * 0.48 + (seed % 23) * 0.09);
  for (let i = 0; i < 50; i++) {
    let t = (i / 50) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(
      Math.cos(t) * 210,
      Math.sin(t * (2 + (index % 3))) * 132,
      215,
      98,
      t + ((data.photos ?? 0) % 8) + Math.sin(t * 3) * 0.22,
      0,
      Math.PI * 2,
    );
    ctx.lineWidth = 20;
    ctx.strokeStyle = "#111";
    ctx.stroke();
    ctx.lineWidth = 6;
    ctx.strokeStyle = bg;
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = "#111";
  ctx.font = "bold 36px monospace";
  ctx.fillText(category, 62, 88);
  ctx.fillText(data.period, 860, 88);
  ctx.font = "bold 216px Arial";
  ctx.fillText(value, 48, 1140, 980);
  ctx.font = "54px Arial";
  let line = "",
    y = 1250;
  for (const w of description.split(" ")) {
    if (ctx.measureText(line + w).width > 935) {
      ctx.fillText(line, 65, y, 935);
      line = "";
      y += 65;
    }
    line += w + " ";
  }
  ctx.fillText(line, 65, y, 935);
  ctx.font = "bold 38px monospace";
  ctx.fillText(
    (data === demo ? "WRAP / SAMPLE" : "WRAP") +
      "      ✳      0" +
      (index + 1) +
      " / 0" +
      cards.length,
    62,
    1550,
  );
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    c.animate(
      [
        { opacity: 0.4, transform: "scale(.965) rotate(-2deg)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 390, easing: "ease-out" },
    );
}
function stop() {
  clearInterval(timer);
  timer = null;
  $("#play").textContent = "Play story ▶";
}
function move(n) {
  stop();
  index =
    (index + n + stories(data, friend).length) % stories(data, friend).length;
  draw();
}
$("#prev").onclick = () => move(-1);
$("#next").onclick = () => move(1);
$("#play").onclick = () => {
  if (timer) return stop();
  index = 0;
  draw();
  c.scrollIntoView({ block: "center" });
  $("#play").textContent = "Pause Ⅱ";
  timer = setInterval(() => {
    if (index + 1 === stories(data, friend).length) return stop();
    index++;
    draw();
  }, 4200);
};
$("#save").onclick = () => {
  stop();
  let a = document.createElement("a");
  a.download = "wrap-" + data.period + "-" + (index + 1) + ".png";
  const out = document.createElement("canvas");
  out.width = 1080;
  out.height = 1920;
  const g = out.getContext("2d");
  g.fillStyle =
    "rgb(" + ctx.getImageData(1, 1, 1, 1).data.slice(0, 3).join(",") + ")";
  g.fillRect(0, 0, 1080, 1920);
  g.drawImage(c, 0, 150);
  a.href = out.toDataURL();
  if (window.WrapAndroid) WrapAndroid.save(a.href.split(",")[1]);
  else a.click();
};
function openPanel(title) {
  stop();
  $("#heading").textContent = title;
  $("#fields").replaceChildren();
  modal.showModal();
}
$("#closeBtn").onclick = () => modal.close();
function edit(pair) {
  openPanel(pair ? "Duo edition" : "Make your Wrap");
  let fields = $("#fields");
  fields.innerHTML = pair
    ? "<p>Enter a friend’s totals for the same period with their permission. These stay in memory.</p>"
    : '<p>Start with an app and minutes. Leave unknown counts blank to skip those cards.</p><label>Edition<select name=kind><option>Monthly</option><option>Yearly</option></select></label><label>Period<input name=period type=month min=2000-01 required max="' +
      month +
      '" value="' +
      month +
      '"></label>';
  for (let [k, label] of Object.entries(labels)) {
    if (pair && !["app", "photos"].includes(k)) continue;
    fields.innerHTML +=
      "<label>" +
      label +
      "<input " +
      (pair || ["app", "minutes"].includes(k) ? "required " : "") +
      'name="' +
      k +
      '" ' +
      (k === "app"
        ? 'maxlength=22 pattern=".*\\S.*"'
        : "type=number min=0 max=9999999") +
      "></label>";
  }
  fields.innerHTML +=
    "<button class=lime>" +
    (pair ? "Reveal duo" : "Save edition") +
    "</button>";
  let form = $("#editor");
  if (!pair)
    form.elements.kind.onchange = (e) => {
      let annual = e.target.value === "Yearly",
        p = form.elements.period;
      p.type = annual ? "number" : "month";
      p.min = annual ? "2000" : "2000-01";
      p.max = annual
        ? String(now.getFullYear() - (now.getMonth() === 11 ? 0 : 1))
        : month;
      p.value = p.max;
    };
  if (!pair && window.WrapAndroid) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Suggest from Android usage";
    button.onclick = () => WrapAndroid.usage(form.elements.period.value);
    form.elements.period.addEventListener("input", () =>
      $("#suggestions")?.remove(),
    );
    form.elements.kind.addEventListener("change", () =>
      $("#suggestions")?.remove(),
    );
    form.elements.period.parentElement.after(button);
    button.after(
      Object.assign(document.createElement("p"), {
        textContent:
          "Android may include activity outside this period. Review estimated minutes before saving.",
      }),
    );
  }
  form.onsubmit = (e) => {
    e.preventDefault();
    let d = Object.fromEntries(new FormData(form));
    for (let k of Object.keys(d))
      if (!["app", "period", "kind"].includes(k))
        d[k] = d[k] === "" ? null : Number(d[k]);
    d.app = d.app.trim();
    if (pair) {
      friend = d;
      index = stories(data, friend).length - 1;
    } else {
      if (db[d.period] && !confirm("Replace the edition for " + d.period + "?"))
        return;
      try {
        stories(d);
      } catch {
        alert("Check the edition, app name and totals.");
        return;
      }
      if (!commit(d.period, d)) return;
      data = d;
      friend = null;
      index = 0;
    }
    modal.close();
    draw();
  };
}
$("#create").onclick = () => edit(false);
$("#duo").onclick = () => edit(true);
$("#archive").onclick = () => {
  openPanel("Your archive");
  let fields = $("#fields");
  fields.innerHTML =
    "<p>Only on this browser. Save your favourite cards before clearing site data.</p>";
  for (let period of Object.keys(db).sort().reverse()) {
    let row = document.createElement("div");
    for (let action of ["View", "Delete"]) {
      let b = document.createElement("button");
      b.type = "button";
      b.textContent = action + " " + period;
      b.onclick = () => {
        if (action === "Delete") {
          if (!confirm("Delete " + period + "?")) return;
          if (!commit(period)) return;
          data = db[Object.keys(db).sort().pop()] || demo;
        } else data = db[period];
        friend = null;
        index = 0;
        modal.close();
        draw();
      };
      row.append(b);
    }
    fields.append(row);
  }
};
draw();

function suggestUsage(period, name, minutes) {
  const fields = document.querySelector("#editor").elements;
  if (fields.period?.value !== period || !modal.open) return;
  fields.app.value = name.slice(0, 22);
  fields.minutes.value = minutes;
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) stop();
});
document.addEventListener("keydown", (e) => {
  if (modal.open) return;
  if (e.key === "ArrowLeft") move(-1);
  if (e.key === "ArrowRight") move(1);
});
let origin;
c.addEventListener(
  "touchstart",
  (e) => {
    origin = e.touches[0];
  },
  { passive: true },
);
c.addEventListener("touchend", (e) => {
  if (!origin) return;
  const x = e.changedTouches[0].clientX - origin.clientX,
    y = e.changedTouches[0].clientY - origin.clientY;
  if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.4) move(x < 0 ? 1 : -1);
  origin = null;
});
function chooseUsage(period, options) {
  const form = $("#editor");
  if (!modal.open || period !== form.elements.period?.value) return;
  $("#suggestions")?.remove();
  const section = document.createElement("div");
  section.id = "suggestions";
  const intro = document.createElement("p");
  intro.textContent =
    "Choose a foreground estimate. Other counts stay blank unless you enter them.";
  section.append(intro);
  for (const [name, minutes] of options) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = name + " · " + minutes + " min";
    button.onclick = () => {
      suggestUsage(period, name, minutes);
      section.remove();
    };
    section.append(button);
  }
  form.elements.period.parentElement.after(section);
}
function refreshReminder() {
  const button = document.querySelector("#monthly");
  if (button)
    button.textContent = WrapAndroid.monthly()
      ? "Monthly reminder · On"
      : "Monthly reminder · Off";
}
if (window.WrapAndroid) {
  const button = document.createElement("button");
  button.id = "monthly";
  button.onclick = () => WrapAndroid.toggleMonthly();
  $("#nextDrop").after(button);
  refreshReminder();
}
