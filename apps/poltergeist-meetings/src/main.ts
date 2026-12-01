import {
  defineRevenantElements,
  parseIcs,
  expandEvent,
  detectAll,
  groupBy,
  addDays,
  type Occurrence,
  type Series,
} from "@revenant/skeleton";
import { normalize } from "./normalize";
import { rules } from "./rules";
import { SAMPLE_ICS } from "./sample";

defineRevenantElements();

interface SeriesWithSource extends Series {
  source: "from RRULE" | "detected from repeats";
  startHour: number; // 0-23, extracted from the event's original dtstart
}

const keptSeries = new Set<string>();

/** Extract hour from an ICS date string like "2026-01-05 10:00" or "2026-01-05". */
function extractHour(dtstart: string): number {
  if (!dtstart) return 9;
  // "YYYY-MM-DD HH:MM" or "YYYY-MM-DDTHH:MM"
  const sep = dtstart.indexOf(" ") !== -1 ? " " : "T";
  const timePart = dtstart.split(sep)[1];
  if (!timePart) return 9;
  const hh = parseInt(timePart.slice(0, 2), 10);
  return isNaN(hh) ? 9 : hh;
}

/** Compute duration in minutes from two ICS date strings. */
function computeDuration(dtstart: string, dtend: string): number {
  // Replace space separator with T so Date can parse it
  const s = new Date(dtstart.replace(" ", "T") + "Z").getTime();
  const e = new Date(dtend.replace(" ", "T") + "Z").getTime();
  if (isNaN(s) || isNaN(e)) return 60;
  return Math.max(1, Math.round((e - s) / 60000));
}

function handleFile(_: string, text: string) {
  const events = parseIcs(text);
  const today = new Date().toISOString().slice(0, 10);
  const from = addDays(today, -365);
  const to = addDays(today, 56);

  // Map normalised key → start hour (from the event's original dtstart)
  const hourMap = new Map<string, number>();

  const rruleOcc: Occurrence[] = [];
  const detectedOcc: Occurrence[] = [];

  for (const ev of events) {
    if (ev.allDay || !ev.summary) continue;

    let dur = ev.duration || 60;
    if (ev.dtstart && ev.dtend) {
      dur = computeDuration(ev.dtstart, ev.dtend);
    }

    const key = normalize(ev.summary);
    if (!hourMap.has(key)) {
      hourMap.set(key, extractHour(ev.dtstart ?? ""));
    }

    if (ev.rrule) {
      const dateOnlyStart = ev.dtstart ? ev.dtstart.slice(0, 10) : ev.dtstart;
      const normalizedEv = { ...ev, dtstart: dateOnlyStart };
      const instances = expandEvent(normalizedEv, from, to);
      for (const date of instances) {
        rruleOcc.push({
          key,
          label: ev.summary,
          date,
          amount: dur,
          unit: "minutes",
          source: "from RRULE",
        });
      }
    } else if (ev.dtstart && ev.dtstart.slice(0, 10) >= from &&
               ev.dtstart.slice(0, 10) <= to) {
      detectedOcc.push({
        key,
        label: ev.summary,
        date: ev.dtstart.slice(0, 10),
        amount: dur,
        unit: "minutes",
        source: "detected from repeats",
      });
    }
  }

  const rruleSeries = detectAll(groupBy(rruleOcc), normalize).series;
  const detectedSeries = detectAll(groupBy(detectedOcc), normalize).series;

  const allSeries: SeriesWithSource[] = [
    ...rruleSeries.map((s) => ({
      ...s,
      source: "from RRULE" as const,
      startHour: hourMap.get(s.key) ?? 9,
    })),
    ...detectedSeries.map((s) => ({
      ...s,
      source: "detected from repeats" as const,
      startHour: hourMap.get(s.key) ?? 9,
    })),
  ];

  // annualToll from skeleton is in minutes; convert to hours for display
  for (const s of allSeries) {
    s.annualToll = s.annualToll / 60;
  }

  allSeries.sort((a, b) => b.annualToll - a.annualToll);
  renderApp(allSeries, today);
}

function renderApp(series: SeriesWithSource[], today: string) {
  const app = document.getElementById("app");
  if (!app) return;

  if (!series.length) {
    app.innerHTML = `<p>No recurring meetings found.</p><button id="back">Back</button>`;
    document.getElementById("back")?.addEventListener("click", showDropzone);
    return;
  }

  // annualToll is already in hours (converted in handleFile)
  const freed = series
    .filter((s) => !keptSeries.has(s.key))
    .reduce((sum, x) => sum + x.annualToll, 0)
    .toFixed(1);

  const fmt = (d: string) =>
    new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(new Date(d + "T00:00:00Z"));

  const graves = series
    .map((s) => {
      const isKept = keptSeries.has(s.key);
      const esc = (v: string) => v.replace(/"/g, "&quot;");
      const src = s.source === "from RRULE" ? "RRULE" : "detected";
      const cls = isKept ? "kept" : "";
      return `<rv-grave data-key="${s.key}" name="${esc(s.label)}"
        cadence="${s.cadence}" next="${fmt(s.nextDate)}"
        toll="${s.annualToll.toFixed(1)}" toll-unit="hrs/yr"
        stability="${s.stability.toFixed(2)}" explain="${esc(s.explain)}"
        source="${src}" class="${cls}"></rv-grave>`;
    })
    .join("");

  // Compute weekly load data (typicalAmount is minutes; convert to hours)
  const loadData = [];
  for (let w = 0; w < 8; w++) {
    const ws = addDays(today, w * 7);
    const we = addDays(ws, 6);
    let hours = 0;
    for (const s of series) {
      for (const occ of s.dates) {
        if (occ >= ws && occ <= we) hours += s.typicalAmount / 60;
      }
    }
    loadData.push({
      week: ws,
      value: Math.round(hours * 10) / 10,
      label: `W${w + 1}`,
    });
  }

  // Compute week grid data (Mon–Sun of current week, by hour)
  // s.dates are date-only strings; use s.startHour for the event's time slot.
  const todayDate = new Date(today + "T00:00:00Z");
  const dow = todayDate.getUTCDay();
  const diff = dow === 0 ? -6 : 1 - dow;
  const mondayDate = new Date(todayDate);
  mondayDate.setUTCDate(todayDate.getUTCDate() + diff);
  const sundayDate = new Date(mondayDate);
  sundayDate.setUTCDate(mondayDate.getUTCDate() + 7);

  const cells = [];
  const map = new Map<string, { label: string; count: number }>();

  for (const s of series) {
    const h = s.startHour;
    for (const d of s.dates) {
      const eventDate = new Date(d + "T00:00:00Z");
      if (eventDate < mondayDate || eventDate >= sundayDate) continue;
      const dayOfWeek = eventDate.getUTCDay();
      const k = `${dayOfWeek}-${h}`;
      const ex = map.get(k) ?? { label: s.label, count: 0 };
      map.set(k, { label: ex.label, count: ex.count + 1 });
    }
  }

  for (const [k, v] of map) {
    const [day, hour] = k.split("-").map(Number);
    cells.push({ day, hour, label: v.label, count: v.count });
  }

  app.innerHTML = `
    <div class="freed-hours">
      Potential saved: <strong>${freed}</strong> hrs/year if laid to rest
    </div>
    <div class="charts-row">
      <div class="chart-container">
        <div class="chart-title">Weekly Load (8 weeks)</div>
        <rv-load-chart id="load-chart"></rv-load-chart>
      </div>
      <div class="chart-container">
        <div class="chart-title">Haunted Week Schedule</div>
        <rv-haunted-week id="haunted-week"></rv-haunted-week>
      </div>
    </div>
    <div class="grave-row-label">Recurring meetings</div>
    <rv-crypt>${graves}</rv-crypt>
    <button id="back">Back</button>
  `;

  document.querySelector<any>("#load-chart")!.chartData = loadData;
  document.querySelector<any>("#haunted-week")!.weekData = cells;

  document.getElementById("back")?.addEventListener("click", showDropzone);

  document.querySelectorAll("rv-grave").forEach((g) => {
    g.addEventListener("click", () => {
      const s = series.find((x) => x.key === (g as any).getAttribute("data-key"));
      if (s) showLayToRest(s, series, today);
    });
  });
}

function showLayToRest(
  s: SeriesWithSource,
  series: SeriesWithSource[],
  today: string
) {
  const dialog = document.getElementById("lay-to-rest-dialog");
  const name = document.getElementById("dialog-series-name");
  const drafts = document.getElementById("dialog-drafts");
  const keep = document.getElementById("dialog-keep");

  if (name) name.textContent = s.label;

  const h = s.annualToll.toFixed(1);
  const msgs = [
    { title: "End the series", text: `Hi, cancel ${s.label}. It takes ${h} hrs/yr.` },
    { title: "Biweekly", text: `Move ${s.label} to biweekly? Save ${h} hrs/yr.` },
    { title: "Make optional", text: `${s.label} optional? Currently ${h} hrs/yr.` },
  ];

  if (drafts) {
    drafts.innerHTML = msgs
      .map(
        (m) => `
      <div class="draft">
        <div class="draft-title">${m.title}</div>
        <div class="draft-text">${m.text}</div>
        <button class="copy-btn" data-text="${m.text.replace(/"/g, "&quot;")}">Copy</button>
      </div>
    `
      )
      .join("");

    document.querySelectorAll(".copy-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const text = (btn as any).getAttribute("data-text");
        navigator.clipboard.writeText(text).catch(() => {
          const ta = document.createElement("textarea");
          ta.value = text;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          document.body.removeChild(ta);
        });
        btn.textContent = "Copied!";
        setTimeout(() => {
          btn.textContent = "Copy";
        }, 2000);
      });
    });
  }

  if (keep) {
    keep.onclick = () => {
      keptSeries.add(s.key);
      dialog?.classList.remove("active");
      renderApp(series, today);
    };
  }

  document.getElementById("dialog-close")!.onclick = () =>
    dialog?.classList.remove("active");

  dialog?.classList.add("active");
}

function showDropzone() {
  const app = document.getElementById("app");
  if (!app) return;
  app.innerHTML = `
    <rv-dropzone id="dz">Drop an .ics calendar export or click to upload</rv-dropzone>
    <button id="sample-btn">Try the sample</button>
  `;
  document.querySelector<any>("#dz")?.addEventListener("rv-file", (e: any) =>
    handleFile(e.detail.name, e.detail.text)
  );
  document.getElementById("sample-btn")?.addEventListener("click", () =>
    handleFile("sample.ics", SAMPLE_ICS)
  );
}

showDropzone();
