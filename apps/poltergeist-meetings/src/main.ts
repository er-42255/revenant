import {
  defineRevenantElements,
  parseIcs,
  expandEvent,
  detectAll,
  groupBy,
  addDays,
  weekGrid,
  type Occurrence,
  type Series,
  type Cell,
} from "@revenant/skeleton";
import { normalize } from "./normalize";
import { rules, type Finding } from "./rules";
import { SAMPLE_ICS } from "./sample";

defineRevenantElements();

interface SeriesWithSource extends Series {
  source: "from RRULE" | "detected from repeats";
  findings: Finding[];
}

const keptSeries = new Set<string>();

function getToday(): string {
  return new Date().toISOString().slice(0, 10);
}

function formatDateEnUS(dateStr: string): string {
  if (!dateStr) return "";
  const date = new Date(dateStr + "T00:00:00Z");
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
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
  document.getElementById("sample-btn")?.addEventListener("click", loadSample);
}

function loadSample() {
  handleFile("sample.ics", SAMPLE_ICS);
}

function handleFile(_n: string, text: string) {
  const events = parseIcs(text);
  const today = getToday();
  const from = addDays(today, -365);
  const to = addDays(today, 56);

  const rruleOcc: Occurrence[] = [];
  const detectedOcc: Occurrence[] = [];

  for (const ev of events) {
    if (ev.allDay || !ev.summary) continue;

    let dur = ev.duration || 60;
    if (ev.dtstart && ev.dtend) {
      const start = new Date(ev.dtstart + "Z").getTime();
      const end = new Date(ev.dtend + "Z").getTime();
      dur = Math.max(1, Math.round((end - start) / 60000));
    }

    if (ev.rrule) {
      // Normalize dtstart to date-only format for expandEvent
      const dateOnlyStart = ev.dtstart ? ev.dtstart.slice(0, 10) : ev.dtstart;
      const normalizedEv = { ...ev, dtstart: dateOnlyStart };
      const instances = expandEvent(normalizedEv, from, to);
      for (const date of instances) {
        rruleOcc.push({
          key: normalize(ev.summary),
          label: ev.summary,
          date,
          amount: dur,
          unit: "minutes",
          source: "from RRULE",
        });
      }
    } else if (ev.dtstart && ev.dtstart >= from && ev.dtstart <= to) {
      detectedOcc.push({
        key: normalize(ev.summary),
        label: ev.summary,
        date: ev.dtstart,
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
      findings: rules(s, [...rruleSeries, ...detectedSeries], today),
    })),
    ...detectedSeries.map((s) => ({
      ...s,
      source: "detected from repeats" as const,
      findings: rules(s, [...rruleSeries, ...detectedSeries], today),
    })),
  ];

  allSeries.sort((a, b) => b.annualToll - a.annualToll);
  renderApp(allSeries, today);
}

function renderApp(series: SeriesWithSource[], today: string) {
  const app = document.getElementById("app");
  if (!app) return;

  if (!series.length) {
    app.innerHTML = `<p>No recurring meetings found.</p>
      <button id="back">Back</button>`;
    document.getElementById("back")?.addEventListener("click", showDropzone);
    return;
  }

  // Calculate freed hours excluding kept series
  const freed = series
    .filter((s) => !keptSeries.has(s.key))
    .reduce((s, x) => s + x.annualToll, 0)
    .toFixed(1);
  
  const graves = series
    .map((s) => {
      const isKept = keptSeries.has(s.key);
      return `<rv-grave 
        data-key="${s.key}"
        name="${s.label.replace(/"/g, "&quot;")}" 
        cadence="${s.cadence}"
        next="${formatDateEnUS(s.nextDate)}" 
        toll="${s.annualToll.toFixed(0)}" 
        toll-unit="hrs/yr"
        stability="${s.stability.toFixed(2)}" 
        explain="${s.explain.replace(/"/g, "&quot;")}"
        source="${s.source === "from RRULE" ? "RRULE" : "detected"}"
        class="${isKept ? "kept" : ""}">
      </rv-grave>`;
    })
    .join("");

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

  const chartEl = document.querySelector<any>("#load-chart");
  if (chartEl) chartEl.chartData = computeWeeklyLoad(series, today);

  const weekEl = document.querySelector<any>("#haunted-week");
  if (weekEl) weekEl.weekData = computeWeekGrid(series, today);

  document.getElementById("back")?.addEventListener("click", showDropzone);

  document.querySelectorAll("rv-grave").forEach((g) => {
    g.addEventListener("click", () => {
      const s = series.find((x) => x.key === (g as any).getAttribute("data-key"));
      if (s) showLayToRest(s, series, today);
    });
  });
}

function computeWeeklyLoad(
  series: SeriesWithSource[],
  today: string
): Array<{ week: string; value: number; label: string }> {
  const data = [];
  for (let w = 0; w < 8; w++) {
    const ws = addDays(today, w * 7);
    const we = addDays(ws, 6);
    let hours = 0;
    for (const s of series) {
      for (const occ of s.dates) {
        if (occ >= ws && occ <= we) hours += s.typicalAmount / 60;
      }
    }
    data.push({
      week: ws,
      value: Math.round(hours * 10) / 10,
      label: `W${w + 1}`,
    });
  }
  return data;
}

function computeWeekGrid(series: SeriesWithSource[], today: string) {
  const cells: Array<{day: number; hour: number; label: string; count: number}> = [];
  const map = new Map<string, {label: string; count: number}>();

  // Find Monday of this week
  const todayDate = new Date(today + "T00:00:00Z");
  const dow = todayDate.getUTCDay();
  const diff = dow === 0 ? -6 : 1 - dow;
  const mondayDate = new Date(todayDate);
  mondayDate.setUTCDate(todayDate.getUTCDate() + diff);
  
  for (const s of series) {
    for (const d of s.dates) {
      const eventDate = new Date(d + "T00:00:00Z");
      if (eventDate < mondayDate) continue;
      
      const sundayDate = new Date(mondayDate);
      sundayDate.setUTCDate(mondayDate.getUTCDate() + 7);
      if (eventDate >= sundayDate) continue;

      const dayOfWeek = eventDate.getUTCDay();
      let h = 9;
      if (d.includes(" ")) {
        const timePart = d.split(" ")[1];
        const hh = parseInt(timePart.slice(0, 2));
        if (!isNaN(hh)) h = hh;
      }
      const k = `${dayOfWeek}-${h}`;
      const ex = map.get(k) || {label: s.label, count: 0};
      map.set(k, {label: ex.label, count: ex.count + 1});
    }
  }

  for (const [k, v] of map) {
    const [day, hour] = k.split("-").map(Number);
    cells.push({day, hour, label: v.label, count: v.count});
  }
  return cells;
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
  const close = document.getElementById("dialog-close");

  if (name) name.textContent = s.label;

  const h = s.annualToll.toFixed(1);
  const msgs = [
    {title: "End the series", text: `Hi, cancel ${s.label}. It takes ${h} hrs/yr.`},
    {title: "Biweekly", text: `Move ${s.label} to biweekly? Save ${h} hrs/yr.`},
    {title: "Make optional", text: `${s.label} optional? Currently ${h} hrs/yr.`},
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
  if (close) close.onclick = () => dialog?.classList.remove("active");

  dialog?.classList.add("active");
}

showDropzone();
