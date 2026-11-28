import {
  defineRevenantElements,
  parseIcs,
  expandEvent,
  detectAll,
  groupBy,
  type Occurrence,
  type Series,
  addDays,
} from "@revenant/skeleton";
import { normalize } from "./normalize";
import { rules, type Finding } from "./rules";

defineRevenantElements();

interface SeriesWithSource extends Series {
  source: "from RRULE" | "detected from repeats";
  findings: Finding[];
}

function app(): HTMLElement {
  return document.getElementById("app") ?? document.body;
}

function getToday(): string {
  return new Date().toISOString().slice(0, 10);
}

function getHorizon(): { from: string; to: string } {
  const today = getToday();
  const from = addDays(today, -365);
  const to = addDays(today, 56);
  return { from, to };
}

function showDropzone() {
  app().innerHTML = `
    <rv-dropzone id="dz">Drop an .ics calendar export or click to upload</rv-dropzone>
    <button id="sample-btn">Try the sample</button>
  `;
  document.querySelector<any>("#dz")?.addEventListener("rv-file", (e: any) => {
    handleFile(e.detail.name, e.detail.text);
  });
  document.getElementById("sample-btn")?.addEventListener("click", loadSample);
}

function loadSample() {
  handleFile("sample.ics", SAMPLE_ICS);
}

function handleFile(_name: string, text: string) {
  const events = parseIcs(text);
  const today = getToday();
  const { from, to } = getHorizon();

  // Track series: both RRULE-expanded and detected repeats
  const rruleOccurrences: Occurrence[] = [];
  const detectedOccurrences: Occurrence[] = [];

  for (const ev of events) {
    // Skip all-day events (they are not meetings)
    if (ev.allDay) continue;

    // Skip events without summary
    if (!ev.summary) continue;

    // Calculate duration in minutes
    let duration = 0;
    if (ev.duration) {
      duration = ev.duration;
    } else if (ev.dtstart && ev.dtend) {
      // Simple calculation: difference between start and end
      const start = new Date(ev.dtstart + "Z").getTime();
      const end = new Date(ev.dtend + "Z").getTime();
      duration = Math.max(1, Math.round((end - start) / 60000));
    } else {
      duration = 60; // Default 1 hour
    }

    if (ev.rrule) {
      // RRULE-based: expand and tag as "from RRULE"
      const instances = expandEvent(ev, from, to);
      for (const date of instances) {
        rruleOccurrences.push({
          key: normalize(ev.summary || ""),
          label: ev.summary || "",
          date,
          amount: duration,
          unit: "minutes",
          source: "from RRULE",
        });
      }
    } else {
      // Single event: collect for detection
      if (ev.dtstart && ev.dtstart >= from && ev.dtstart <= to) {
        detectedOccurrences.push({
          key: normalize(ev.summary || ""),
          label: ev.summary || "",
          date: ev.dtstart,
          amount: duration,
          unit: "minutes",
          source: "detected from repeats",
        });
      }
    }
  }

  // Group and detect series
  const rruleGroups = groupBy(rruleOccurrences);
  const detectedGroups = groupBy(detectedOccurrences);

  const { series: rruleSeries } = detectAll(rruleGroups, normalize);
  const { series: detectedSeries } = detectAll(detectedGroups, normalize);

  // Tag with source and apply rules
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

  // Sort by annual toll (hours per year)
  allSeries.sort((a, b) => b.annualToll - a.annualToll);

  renderApp(allSeries, today);
}

function renderApp(series: SeriesWithSource[], today: string) {
  if (series.length === 0) {
    app().innerHTML = `<p>No recurring meetings found.</p>
      <button id="back">Back</button>`;
    document.getElementById("back")?.addEventListener("click", showDropzone);
    return;
  }

  // Compute freed hours for kept series
  let freedHours = 0;
  const keptSeries = new Set<string>();

  const html = series
    .map((s) => {
      const name = s.label.replace(/"/g, "&quot;");
      const expl = s.explain.replace(/"/g, "&quot;");
      const src = s.source === "from RRULE" ? "RRULE" : "detected";
      const toll = s.annualToll.toFixed(0);

      return `<rv-grave 
        data-key="${s.key}"
        name="${name}" 
        cadence="${s.cadence}"
        next="${s.nextDate}" 
        toll="${toll}" 
        toll-unit="hrs/yr"
        stability="${s.stability.toFixed(2)}" 
        explain="${expl}"
        source="${src}">
      </rv-grave>`;
    })
    .join("\n    ");

  app().innerHTML = `
    <div class="freed-hours" id="freed-hours" style="display:none;">
      <strong>Freed hours:</strong> <span id="freed-hours-value">0</span> hrs/year if kept items end
    </div>
    <div class="charts-row">
      <div class="chart-container">
        <div class="chart-title">Weekly Meeting Load (next 8 weeks)</div>
        <rv-load-chart></rv-load-chart>
      </div>
      <div class="chart-container">
        <div class="chart-title">Meeting Schedule (haunted week)</div>
        <rv-haunted-week></rv-haunted-week>
      </div>
    </div>
    <div class="grave-row-label">Series</div>
    <div id="grave-container">
      <rv-crypt>${html}</rv-crypt>
    </div>
    <div id="buried-container" style="display:none;">
      <div class="grave-row-label">Laid to rest</div>
      <div id="buried-graves"></div>
    </div>
    <button id="back" style="margin-top:2rem;">Back</button>
  `;

  document.getElementById("back")?.addEventListener("click", showDropzone);

  // Handle lay-to-rest
  document.querySelectorAll("rv-grave").forEach((el) => {
    el.addEventListener("click", (e: any) => {
      const key = (el as any).getAttribute("data-key");
      const s = series.find((x) => x.key === key);
      if (s) showLayToRest(s, series, today);
    });
  });
}

function showLayToRest(
  s: SeriesWithSource,
  allSeries: SeriesWithSource[],
  today: string
) {
  const dialog = document.getElementById("lay-to-rest-dialog") as HTMLElement;
  const seriesName = document.getElementById("dialog-series-name");
  const draftsDiv = document.getElementById("dialog-drafts");
  const keepBtn = document.getElementById("dialog-keep");
  const closeBtn = document.getElementById("dialog-close");

  if (seriesName) seriesName.textContent = s.label;

  const hours = s.annualToll.toFixed(1);
  const drafts = [
    {
      title: "End the series",
      text: `Hi, I'd like to cancel ${s.label}. It takes ${hours} hours a year.`,
    },
    {
      title: "Move to biweekly",
      text: `Hi, could we move ${s.label} to biweekly? This would save ${hours} hours a year.`,
    },
    {
      title: "Make it optional",
      text: `Hi, could ${s.label} become optional? It currently takes ${hours} hours a year.`,
    },
  ];

  if (draftsDiv) {
    draftsDiv.innerHTML = drafts
      .map(
        (d) => `
      <div class="draft">
        <div class="draft-title">${d.title}</div>
        <div class="draft-text">${d.text}</div>
        <button class="copy-btn" data-text="${d.text.replace(/"/g, "&quot;")}">Copy</button>
      </div>
    `
      )
      .join("");

    document.querySelectorAll(".copy-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const text = (btn as any).getAttribute("data-text");
        navigator.clipboard.writeText(text);
        btn.textContent = "Copied!";
        setTimeout(() => {
          btn.textContent = "Copy";
        }, 2000);
      });
    });
  }

  if (keepBtn) {
    keepBtn.onclick = () => {
      // Move to kept section
      dialog.classList.remove("active");
    };
  }

  if (closeBtn) {
    closeBtn.onclick = () => {
      dialog.classList.remove("active");
    };
  }

  dialog.classList.add("active");
}

const SAMPLE_ICS = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Revenant//EN
BEGIN:VEVENT
SUMMARY:Weekly Sync
DTSTART:20250915T090000Z
DTEND:20250915T100000Z
RRULE:FREQ=WEEKLY;BYDAY=MO
END:VEVENT
BEGIN:VEVENT
SUMMARY:Sprint Planning
DTSTART:20250901T140000Z
DTEND:20250901T150000Z
RRULE:FREQ=WEEKLY;BYDAY=MO;INTERVAL=2
END:VEVENT
BEGIN:VEVENT
SUMMARY:Monthly All-Hands
DTSTART:20250901T110000Z
DTEND:20250901T120000Z
RRULE:FREQ=MONTHLY;BYDAY=1TU
END:VEVENT
BEGIN:VEVENT
SUMMARY:1:1 Check-in
DTSTART:20250901T100000Z
DTEND:20250901T103000Z
END:VEVENT
BEGIN:VEVENT
SUMMARY:1:1 Check-in
DTSTART:20250908T100000Z
DTEND:20250908T103000Z
END:VEVENT
BEGIN:VEVENT
SUMMARY:1:1 Check-in
DTSTART:20250915T100000Z
DTEND:20250915T103000Z
END:VEVENT
BEGIN:VEVENT
SUMMARY:Cancelled Event
DTSTART:20250915T160000Z
DTEND:20250915T170000Z
STATUS:CANCELLED
END:VEVENT
END:VCALENDAR`;

showDropzone();
