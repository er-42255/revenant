import {
  defineRevenantElements, parseCsv, parseDate, detectAll, groupBy,
  addDays, type Occurrence, type Series,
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
const runOutOf = (s: Series) => addDays(s.dates[s.dates.length-1], Math.round(s.lastAmount));
const chip = (cls: string, t: string) =>
  `<span slot="finding" class="chip ${cls}">${esc(t)}</span>`;
const STEPS = "Count what is left|Ask the pharmacy or prescriber for the refill|Pick it up in time";
const fmtDate = (d: string) =>
  new Intl.DateTimeFormat("en-US",{year:"numeric",month:"short",day:"numeric"})
    .format(new Date(d+"T00:00:00"));

function makeSample(): string {
  const p2 = (n: number) => String(n).padStart(2,"0");
  const off = (n: number) => {
    const r = new Date(); r.setDate(r.getDate()+n);
    return `${p2(r.getMonth()+1)}/${p2(r.getDate())}/${r.getFullYear()}`;
  };
  // Fictional medicines: one refilled late once, one stockpiled early once, one quarterly.
  const fills: [string, number, number[]][] = [
    ["Duskaline 20 mg", 30, [-178,-148,-118,-86,-56,-26]],
    ["Cryptazine 10 mg", 30, [-170,-140,-110,-95,-65,-35,-5]],
    ["Lanternol 5 mg", 90, [-440,-350,-260,-170,-80]]];
  return "Date,Medication,Days Supply\n" +
    fills.flatMap(([m, n, ds]) => ds.map(d => `${off(d)},${m},${n}`)).join("\n");
}

function showDropzone() {
  app().innerHTML = `
    <h1>Wraith Refills</h1>
    <p class="lead">Track recurring medications and see when each refill is due.</p>
    <p class="disclaimer"><strong>Not medical advice.</strong> Sample data is fictional.</p>
    <rv-dropzone id="dz" accept="csv">Drop pharmacy CSV or click to browse</rv-dropzone>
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
      const all = rules(s), ok = all.filter(f => f.rule==="on-time").length;
      const fnd = all.filter(f => f.rule!=="on-time").map(f => chip("", f.message)).join("");
      const onTime = all.length ? chip("", `${ok} of ${all.length} refills on time`) : "";
      const runOut = runOutOf(s), dl2 = dl(runOut);
      const statusCls = dl2<0 ? "chip-late" : dl2<=7 ? "chip-warn" : "chip-ok";
      const statusTxt = dl2<0 ? `${Math.abs(dl2)}d overdue` : dl2===0 ? "today" : `in ${dl2}d`;
      return `<rv-grave id="${esc(s.key)}" name="${esc(s.label)}" cadence="${esc(s.cadence)}"
        next="${esc(runOut)}" next-label="Runs out" toll="${Math.max(dl2,0)}" toll-unit="days"
        toll-label="Supply left" lay-label="Refill reminder" keep-label=""
        stability="${s.stability.toFixed(2)}" explain="${esc(s.explain)}">
        ${chip(statusCls, statusTxt)}${fnd}${onTime}</rv-grave>`;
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
      const runOut = runOutOf(s), remind = addDays(runOut,-5);
      app().innerHTML = `<button id="b" class="btn btn-ghost">←</button>
        <rv-lay-to-rest name="${esc(s.label)}" next-date="${esc(runOut)}" series-key="${esc(s.key)}"
          typical-amount="${s.lastAmount.toFixed(0)}" amount-unit="days per fill" steps="${STEPS}"
          heading="Refill reminder" next-label="Runs out" legend="Before it runs out"
          confirm-label="" keep-label="" remind-date="${esc(remind)}"
          remind-summary="Refill ${esc(s.label)}"></rv-lay-to-rest>
        <p class="reminder-note">Reminder: ${esc(fmtDate(remind))} (5 days before run-out)</p>`;
      document.getElementById("b")?.addEventListener("click", showCrypt);
    }
  });
}

showDropzone();
