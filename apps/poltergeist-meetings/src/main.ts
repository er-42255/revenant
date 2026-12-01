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
  startHour: number;  // 0-23, local start hour from original DTSTART
  durationMins: number; // typical meeting duration in minutes
}

const keptSeries = new Set<string>();

/**
 * Parse a floating ICS datetime (YYYYMMDDTHHMMSS or YYYY-MM-DD HH:MM) to hour.
 * Also handles date-only strings — returns 9 as default.
 */
const extractHour = (d: string): number => {
  if (!d) return 9;
  // "YYYYMMDDTHHMMSS" format from ICS parser
  const tIdx = d.indexOf("T");
  if (tIdx !== -1) {
    const h = parseInt(d.slice(tIdx + 1, tIdx + 3), 10);
    return isNaN(h) ? 9 : h;
  }
  // "YYYY-MM-DD HH:MM" format
  const spIdx = d.indexOf(" ");
  if (spIdx !== -1) {
    const h = parseInt(d.slice(spIdx + 1, spIdx + 3), 10);
    return isNaN(h) ? 9 : h;
  }
  return 9;
};

/**
 * Duration in minutes between two floating ICS datetime strings.
 * Strips any trailing Z and parses as local time to avoid UTC shift.
 * Falls back to 60.
 */
const computeDuration = (s: string, e: string): number => {
  const toLocal = (v: string) => {
    // "YYYYMMDDTHHMMSS" → "YYYY-MM-DDTHH:MM:SS"
    const clean = v.replace(/Z$/i, "");
    if (clean.length >= 15 && clean[8] === "T") {
      return `${clean.slice(0,4)}-${clean.slice(4,6)}-${clean.slice(6,8)}` +
             `T${clean.slice(9,11)}:${clean.slice(11,13)}:${clean.slice(13,15)}`;
    }
    return clean.replace(" ", "T");
  };
  const ms = new Date(toLocal(s)).getTime();
  const me = new Date(toLocal(e)).getTime();
  return isNaN(ms) || isNaN(me) ? 60 : Math.max(1, Math.round((me - ms) / 60000));
};

function handleFile(_: string, text: string) {
  const events = parseIcs(text);
  const today = new Date().toISOString().slice(0, 10);
  const from = addDays(today, -365);
  const to = addDays(today, 56);
  const hourMap = new Map<string, number>();
  const durationMap = new Map<string, number>();
  const rruleOcc: Occurrence[] = [];
  const detectedOcc: Occurrence[] = [];

  for (const ev of events) {
    if (ev.allDay || !ev.summary) continue;
    let dur = ev.duration || 60;
    if (ev.dtstart && ev.dtend) dur = computeDuration(ev.dtstart, ev.dtend);
    const key = normalize(ev.summary);
    if (!hourMap.has(key)) {
      hourMap.set(key, extractHour(ev.dtstart ?? ""));
      durationMap.set(key, dur);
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

  const tag = (src: SeriesWithSource["source"]) => (s: Series): SeriesWithSource => ({
    ...s,
    source: src,
    startHour: hourMap.get(s.key) ?? 9,
    durationMins: durationMap.get(s.key) ?? 60,
    annualToll: s.annualToll / 60, // skeleton returns minutes; convert to hours
  });

  const allSeries = [
    ...rruleSeries.map(tag("from RRULE")),
    ...detectedSeries.map(tag("detected from repeats")),
  ].sort((a, b) => b.annualToll - a.annualToll);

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

  // Compute weekly load data for the next 8 weeks (hours per week)
  const loadData = [];
  for (let w = 0; w < 8; w++) {
    const ws = addDays(today, w * 7);
    const we = addDays(ws, 6);
    let hours = 0;
    for (const s of series) {
      for (const occ of s.dates) {
        if (occ >= ws && occ <= we) hours += s.durationMins / 60;
      }
    }
    loadData.push({
      week: ws.slice(5), // MM-DD
      value: Math.round(hours * 10) / 10,
      label: `${Math.round(hours * 10) / 10} hrs`,
    });
  }

  // Compute week grid data: each occurrence occupies its start hour and
  // spans ceil(durationMins / 60) cells.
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
    const spanHours = Math.max(1, Math.ceil(s.durationMins / 60));
    for (const d of s.dates) {
      const eventDate = new Date(d + "T00:00:00Z");
      if (eventDate < mondayDate || eventDate >= sundayDate) continue;
      const dayOfWeek = eventDate.getUTCDay();
      for (let dh = 0; dh < spanHours; dh++) {
        const cellHour = (h + dh) % 24;
        const k = `${dayOfWeek}-${cellHour}`;
        const ex = map.get(k) ?? { label: s.label, count: 0 };
        map.set(k, { label: ex.label, count: ex.count + 1 });
      }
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
