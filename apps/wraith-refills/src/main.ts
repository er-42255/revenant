import {
  defineRevenantElements, parseCsv, parseDate, detectAll, groupBy,
  addDays, writeReminderIcs, type Occurrence, type Series,
} from "@revenant/skeleton";
import { normalize } from "./normalize";
import { rules } from "./rules";

defineRevenantElements();
const state = { series: [] as Series[], occurrences: [] as Occurrence[] };
const app = () => document.querySelector("main")!;

function esc(s: string) {
  return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;")
    .replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}

const dl = (runOut: string) =>
  Math.round((new Date(runOut+"T00:00:00Z").getTime()-Date.now())/86400000);
const fmtDate = (d: string) =>
  new Intl.DateTimeFormat("en-US",{year:"numeric",month:"short",day:"numeric"})
    .format(new Date(d+"T00:00:00"));

function makeSample(): string {
  const p2 = (n: number) => String(n).padStart(2,"0");
  const off = (n: number) => {
    const r = new Date(); r.setDate(r.getDate()+n);
    return `${p2(r.getMonth()+1)}/${p2(r.getDate())}/${r.getFullYear()}`;
  };
  return "Date,Medication,Days Supply\n" +
    `${off(-58)},Metformin,30\n${off(-28)},Metformin,30\n` +
    `${off(-170)},Lisinopril,90\n${off(-80)},Lisinopril,90\n` +
    `${off(-61)},Atorvastatin,30\n${off(-31)},Atorvastatin,30`;
}

function showDropzone() {
  app().innerHTML = `
    <h1>Wraith Refills</h1>
    <p class="lead">Track recurring medications and see when each refill is due.</p>
    <p class="disclaimer"><strong>Not medical advice.</strong> Sample data is fictional.</p>
    <rv-dropzone id="dz">Drop pharmacy CSV or click to browse</rv-dropzone>
    <button id="s" class="btn">Try the sample</button>`;
  app().querySelector<any>("#dz")?.addEventListener(
    "rv-file", (e: any) => handleFile(e.detail.text));
  app().querySelector("#s")?.addEventListener("click", () => handleFile(makeSample()));
}

function handleFile(text: string) {
  try {
    const rows = parseCsv(text);
    if (!rows.length) throw new Error("No data");
    const headers = Object.keys(rows[0]);
    const opts = headers.map(h => `<option value="${esc(h)}">${esc(h)}</option>`).join("");
    const likely = (p: RegExp) => headers.find(h => p.test(h.toLowerCase()))??headers[0];
    app().innerHTML = `<h2>Map columns</h2><form id="f" class="map-form">
      <label>Date<select id="d">${opts}</select></label>
      <label>Medication<select id="m">${opts}</select></label>
      <label>Days Supply<select id="y">${opts}</select></label>
      <button class="btn">Analyze</button></form>`;
    const d = app().querySelector("#d") as HTMLSelectElement;
    const m = app().querySelector("#m") as HTMLSelectElement;
    const y = app().querySelector("#y") as HTMLSelectElement;
    d.value = likely(/date/); m.value = likely(/med|name/); y.value = likely(/supply|days/);
    app().querySelector("#f")?.addEventListener("submit", e => {
      e.preventDefault();
      const occs: Occurrence[] = [];
      for (const row of rows) {
        const date = parseDate(row[d.value]?.trim()||"");
        if (!date) continue;
        const ds = parseFloat(row[y.value]?.trim()||"");
        if (!(ds>0)) continue;
        const key = normalize(row[m.value]?.trim()||"");
        occs.push({ label:row[m.value], key, date, amount:ds, unit:"days", source:row[m.value] });
      }
      if (!occs.length) {
        app().innerHTML = `<p>No data</p><button id="b" class="btn">←</button>`;
        document.getElementById("b")?.addEventListener("click", showDropzone); return;
      }
      state.occurrences = occs;
      state.series = detectAll(groupBy(occs), normalize).series;
      showCrypt();
    });
  } catch {
    app().innerHTML = `<p>Could not parse file.</p><button id="b" class="btn">←</button>`;
    document.getElementById("b")?.addEventListener("click", showDropzone);
  }
}

function showCrypt() {
  const html = state.series
    .sort((a,b) => b.annualToll-a.annualToll)
    .map(s => {
      const fnd = rules(s, state.series)
        .map(f => `<span class="chip">${esc(f.message)}</span>`).join("");
      const runOut = addDays(s.dates[s.dates.length-1], Math.round(s.amounts[s.amounts.length-1]));
      const dl2 = dl(runOut);
      const statusCls = dl2<0 ? "chip chip-late" : dl2<=7 ? "chip chip-warn" : "chip chip-ok";
      const statusTxt = dl2<0 ? `${Math.abs(dl2)}d overdue` : dl2===0 ? "today" : `in ${dl2}d`;
      return `<div class="grave-item"><rv-grave id="${esc(s.key)}" name="${esc(s.label)}"
        cadence="${esc(s.cadence)}" next="${esc(runOut)}" toll="${Math.max(dl2,0)}"
        toll-unit="days left" toll-label="Supply"
        stability="${s.stability.toFixed(2)}" explain="${esc(s.explain)}">
        </rv-grave>
        <div class="card-chips">
          <span class="${statusCls}">${esc(statusTxt)}</span>${fnd}
        </div></div>`;
    }).join("");
  app().innerHTML = `<h1>Wraith Refills</h1>
    <p class="stats">${state.series.length} medication${state.series.length!==1?"s":""} tracked</p>
    <button id="b" class="btn btn-ghost">← New</button>
    <rv-crypt>${html}</rv-crypt>`;
  document.getElementById("b")?.addEventListener("click", () => {
    state.series=[]; state.occurrences=[]; showDropzone();
  });
  app().addEventListener("rv-lay-to-rest", (e: Event) => {
    const s = state.series.find(x => x.key===(e as any).detail.key);
    if (s) {
      const runOut = addDays(s.dates[s.dates.length-1], Math.round(s.amounts[s.amounts.length-1]));
      const remind = addDays(runOut,-5);
      app().innerHTML = `<button id="b" class="btn btn-ghost">←</button>
        <rv-lay-to-rest name="${esc(s.label)}" next-date="${esc(runOut)}"
          typical-amount="${s.typicalAmount.toFixed(0)}"
          series-key="${esc(s.key)}"></rv-lay-to-rest>
        <p class="reminder-note">Reminder: ${esc(fmtDate(remind))} (5 days before run-out)</p>
        <button id="dl" class="btn">Download reminder .ics</button>`;
      document.getElementById("b")?.addEventListener("click", showCrypt);
      document.getElementById("dl")?.addEventListener("click", () => {
        const ics = writeReminderIcs({summary:`Refill ${s.label}`,date:remind,alarmOffset:0});
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([ics],{type:"text/calendar"}));
        a.download = `${s.key}-reminder.ics`; a.click();
      });
    }
  });
}

showDropzone();
