import {
  defineRevenantElements, parseIcs, expandEvent, detectAll, groupBy,
  addDays, type Occurrence, type Series,
} from "@revenant/skeleton";
import { normalize } from "./normalize";
import { rules } from "./rules";
import { SAMPLE_ICS } from "./sample";

defineRevenantElements();

interface SeriesX extends Series {
  source: "from RRULE" | "detected from repeats";
  startHour: number;
  durationMins: number;
}

const keptSeries = new Set<string>();
const esc = (v: string) => v.replace(/&/g,"&amp;").replace(/</g,"&lt;")
  .replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const fmtWeek = (d: string) =>
  new Intl.DateTimeFormat("en-US",{month:"short",day:"numeric"}).format(new Date(d+"T00:00:00"));

const extractHour = (d: string): number => {
  const tIdx = d.indexOf("T");
  if (tIdx !== -1) { const h = parseInt(d.slice(tIdx+1,tIdx+3),10); return isNaN(h) ? 9 : h; }
  const sp = d.indexOf(" ");
  if (sp !== -1) { const h = parseInt(d.slice(sp+1,sp+3),10); return isNaN(h) ? 9 : h; }
  return 9;
};

const computeDuration = (s: string, e: string): number => {
  const toL = (v: string) => {
    const c = v.replace(/Z$/i,"");
    if (c.length >= 15 && c[8] === "T")
      return `${c.slice(0,4)}-${c.slice(4,6)}-${c.slice(6,8)}` +
             `T${c.slice(9,11)}:${c.slice(11,13)}:${c.slice(13,15)}`;
    return c.replace(" ","T");
  };
  const ms = new Date(toL(s)).getTime(), me = new Date(toL(e)).getTime();
  return isNaN(ms)||isNaN(me) ? 60 : Math.max(1, Math.round((me-ms)/60000));
};

function handleFile(_: string, text: string) {
  const events = parseIcs(text);
  const today = new Date().toISOString().slice(0,10);
  const from = addDays(today,-365), to = addDays(today,56);
  const hourMap = new Map<string,number>(), durMap = new Map<string,number>();
  const rruleOcc: Occurrence[] = [], detOcc: Occurrence[] = [];

  for (const ev of events) {
    if (ev.allDay || !ev.summary) continue;
    let dur = ev.duration || 60;
    if (ev.dtstart && ev.dtend) dur = computeDuration(ev.dtstart, ev.dtend);
    const key = normalize(ev.summary);
    if (!hourMap.has(key)) { hourMap.set(key, extractHour(ev.dtstart??"")); durMap.set(key,dur); }
    if (ev.rrule) {
      const instances = expandEvent({...ev, dtstart: ev.dtstart?.slice(0,10)??""}, from, to);
      for (const date of instances)
        rruleOcc.push({ key, label:ev.summary, date, amount:dur,
          unit:"minutes", source:"from RRULE" });
    } else if (ev.dtstart && ev.dtstart.slice(0,10)>=from && ev.dtstart.slice(0,10)<=to) {
      detOcc.push({ key, label:ev.summary, date:ev.dtstart.slice(0,10), amount:dur,
        unit:"minutes", source:"detected from repeats" });
    }
  }

  // The detector predicts one period after the last expanded instance, which is past the
  // 8-week window; a meeting "rises" next at its first instance from today on.
  const upcoming = new Map<string,string>();
  for (const o of [...rruleOcc, ...detOcc]) {
    const u = upcoming.get(o.key);
    if (o.date >= today && (!u || o.date < u)) upcoming.set(o.key, o.date);
  }
  const tag = (src: SeriesX["source"]) => (s: Series): SeriesX => ({
    ...s, nextDate: upcoming.get(s.key) ?? s.nextDate,
    source:src, startHour:hourMap.get(s.key)??9, durationMins:durMap.get(s.key)??60,
    annualToll: s.annualToll/60,
  });
  const allSeries = [
    ...detectAll(groupBy(rruleOcc),normalize).series.map(tag("from RRULE")),
    ...detectAll(groupBy(detOcc),normalize).series.map(tag("detected from repeats")),
  ].sort((a,b) => b.annualToll - a.annualToll);
  renderApp(allSeries, today);
}

function renderApp(series: SeriesX[], today: string) {
  const app = document.getElementById("app");
  if (!app) return;
  if (!series.length) {
    app.innerHTML = `<p>No recurring meetings found.</p><button id="back">Back</button>`;
    document.getElementById("back")?.addEventListener("click", showDropzone);
    return;
  }

  const freed = series.filter(s => !keptSeries.has(s.key))
    .reduce((sum,x) => sum+x.annualToll, 0).toFixed(1);

  const graves = series.map(s => {
    const cls = keptSeries.has(s.key) ? "kept" : "";
    return `<rv-grave data-key="${esc(s.key)}" name="${esc(s.label)}"
      cadence="${s.cadence}" next="${esc(s.nextDate.slice(0,10))}"
      toll="${s.annualToll.toFixed(1)}" toll-unit="hrs/yr"
      stability="${s.stability.toFixed(2)}" explain="${esc(s.explain)}"
      class="${cls}"></rv-grave>`;
  }).join("");

  const loadData = Array.from({length:8}, (_,w) => {
    const ws = addDays(today, w*7), we = addDays(ws, 6);
    let hrs = 0;
    for (const s of series)
      for (const occ of s.dates) if (occ>=ws && occ<=we) hrs += s.durationMins/60;
    const v = Math.round(hrs*10)/10;
    return { week: fmtWeek(ws), value: v, label: `${v} hrs` };
  });

  const todayUTC = new Date(today+"T00:00:00Z");
  const dow = todayUTC.getUTCDay();
  const mon = new Date(todayUTC); mon.setUTCDate(todayUTC.getUTCDate() + (dow===0?-6:1-dow));
  const sun = new Date(mon); sun.setUTCDate(mon.getUTCDate()+7);
  const cellMap = new Map<string,{label:string;count:number}>();
  for (const s of series) {
    const span = Math.max(1, Math.ceil(s.durationMins/60));
    for (const d of s.dates) {
      const ed = new Date(d+"T00:00:00Z");
      if (ed<mon || ed>=sun) continue;
      const dw = ed.getUTCDay();
      for (let dh=0; dh<span; dh++) {
        const k = `${dw}-${(s.startHour+dh)%24}`;
        const ex = cellMap.get(k)??{label:s.label,count:0};
        cellMap.set(k, {label:ex.label, count:ex.count+1});
      }
    }
  }
  const cells = [...cellMap].map(([k,v]) => {
    const [day,hour] = k.split("-").map(Number);
    return {day, hour, label:v.label, count:v.count};
  });

  app.innerHTML = `
    <div class="freed-hours">Recurring meetings take <strong>${freed}</strong> hrs a year
      ${keptSeries.size ? "(kept series not counted)" : ""}</div>
    <div class="charts-row">
      <div class="chart-container"><div class="chart-title">Weekly Load (8 weeks)</div>
        <rv-load-chart id="load-chart"></rv-load-chart></div>
      <div class="chart-container"><div class="chart-title">Haunted Week Schedule</div>
        <rv-haunted-week id="haunted-week"></rv-haunted-week></div>
    </div>
    <div class="grave-row-label">Recurring meetings</div>
    <rv-crypt>${graves}</rv-crypt><button id="back">Back</button>`;

  (document.querySelector<any>("#load-chart"))!.chartData = loadData;
  (document.querySelector<any>("#haunted-week"))!.weekData = cells;
  document.getElementById("back")?.addEventListener("click", showDropzone);
  document.querySelectorAll("rv-grave").forEach(g => {
    g.addEventListener("click", () => {
      const s = series.find(x => x.key===(g as any).getAttribute("data-key"));
      if (s) showLayToRest(s, series, today);
    });
  });
}

function showLayToRest(s: SeriesX, series: SeriesX[], today: string) {
  const dialog = document.getElementById("lay-to-rest-dialog");
  const nameEl = document.getElementById("dialog-series-name");
  const draftsEl = document.getElementById("dialog-drafts");
  const keepEl = document.getElementById("dialog-keep");
  if (nameEl) nameEl.textContent = s.label;
  const h = s.annualToll.toFixed(1), half = (s.annualToll/2).toFixed(1);
  const msgs = [
    { title:"End the series", text:`Hi all,\nI'd like to end "${s.label}". It takes about ${h} `+
      `hours a year of each person's time, and I think we can cover it in writing. If you `+
      `still need it, reply this week and I'll keep it.` },
    { title:"Biweekly", text:`Hi all,\ncould we move "${s.label}" to every other week? That `+
      `gives each of us back about ${half} hours a year. If something can't wait, I'll set `+
      `up a short call.` },
    { title:"Make optional", text:`Hi all,\nfrom next week "${s.label}" is optional. It takes `+
      `about ${h} hours a year, so join when the agenda needs you; I'll share notes `+
      `after each one.` },
  ];
  if (draftsEl) {
    draftsEl.innerHTML = msgs.map(m =>
      `<div class="draft"><div class="draft-title">${m.title}</div>
       <div class="draft-text">${esc(m.text)}</div>
       <button class="copy-btn" data-text="${esc(m.text)}">Copy</button></div>`
    ).join("");
    document.querySelectorAll(".copy-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const text = (btn as any).getAttribute("data-text");
        navigator.clipboard.writeText(text).catch(() => {
          const ta = document.createElement("textarea");
          ta.value = text; document.body.appendChild(ta); ta.select();
          document.execCommand("copy"); document.body.removeChild(ta);
        });
        btn.textContent = "Copied!";
        setTimeout(() => { btn.textContent = "Copy"; }, 2000);
      });
    });
  }
  if (keepEl) keepEl.onclick = () => {
    keptSeries.add(s.key); dialog?.classList.remove("active"); renderApp(series, today);
  };
  document.getElementById("dialog-close")!.onclick = () => dialog?.classList.remove("active");
  dialog?.classList.add("active");
}

function showDropzone() {
  const app = document.getElementById("app");
  if (!app) return;
  app.innerHTML = `
    <rv-dropzone id="dz" accept="ics">Drop an .ics calendar export or click to upload</rv-dropzone>
    <button id="sample-btn">Try the sample</button>`;
  document.querySelector<any>("#dz")?.addEventListener("rv-file", (e: any) =>
    handleFile(e.detail.name, e.detail.text));
  document.getElementById("sample-btn")?.addEventListener("click", () =>
    handleFile("sample.ics", SAMPLE_ICS));
}

showDropzone();
