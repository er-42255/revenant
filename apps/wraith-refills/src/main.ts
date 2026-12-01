import {
  defineRevenantElements,
  parseCsv,
  parseDate,
  detectAll,
  groupBy,
  addDays,
  writeReminderIcs,
  type Occurrence,
  type Series,
} from "@revenant/skeleton";
import { normalize } from "./normalize";
import { rules } from "./rules";

defineRevenantElements();
const state = { series: [] as Series[], occurrences: [] as Occurrence[] };
const app = () => document.querySelector("main")!;

function esc(s: string) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function download(text: string, name: string, type: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
}

function showDropzone() {
  app().innerHTML = `<h1>Wraith Refills</h1><p>Pharmacy CSV (date, med, days)</p>
    <p style="font-size:0.8em"><strong>Not medical advice.</strong> Fictional.</p>
    <rv-dropzone id="dz">Drop or click</rv-dropzone><button id="s">Sample</button>`;
  app().querySelector<any>("#dz")?.addEventListener(
    "rv-file",
    (e: any) => handleFile(e.detail.text)
  );
  app().querySelector("#s")?.addEventListener("click", () => handleFile(
    "Date,Medication,Days Supply\n01/15/2026,Aspirin,30\n02/14/2026,Aspirin,32\n" +
    "01/10/2026,Lisinopril,90\n04/10/2026,Lisinopril,88\n01/20/2026,Metformin,60\n" +
    "03/20/2026,Metformin,60\n02/01/2026,Vitamin D,180\n08/30/2026,Vitamin D,175\n"
  ));
}

function handleFile(text: string) {
  try {
    const rows = parseCsv(text);
    if (!rows.length) throw new Error("No data");
    const headers = Object.keys(rows[0]);
    const opts = headers.map((h) => `<option value="${esc(h)}">${esc(h)}</option>`).join("");
    const likely = (p: RegExp) => headers.find((h) => p.test(h.toLowerCase())) ?? headers[0];
    app().innerHTML = `<h2>Map</h2><form id="f">
      <label>Date<select id="d">${opts}</select></label>
      <label>Med<select id="m">${opts}</select></label>
      <label>Days<select id="y">${opts}</select></label>
      <button>Analyze</button></form>`;
    const d = app().querySelector("#d") as HTMLSelectElement;
    const m = app().querySelector("#m") as HTMLSelectElement;
    const y = app().querySelector("#y") as HTMLSelectElement;
    d.value = likely(/date/);
    m.value = likely(/med|name/);
    y.value = likely(/supply|days/);
    app().querySelector("#f")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const occs: Occurrence[] = [];
      for (const row of rows) {
        const date = parseDate(row[d.value]?.trim() || "");
        if (!date) continue;
        const ds = parseFloat(row[y.value]?.trim() || "");
        if (!(ds > 0)) continue;
        const key = normalize(row[m.value]?.trim() || "");
        occs.push({
          label: row[m.value],
          key,
          date,
          amount: ds,
          unit: "days",
          source: row[m.value],
        });
      }
      if (!occs.length) {
        app().innerHTML = `<p>No data</p><button id="b">←</button>`;
        app().getElementById("b")?.addEventListener("click", showDropzone);
        return;
      }
      state.occurrences = occs;
      state.series = detectAll(groupBy(occs), normalize).series;
      showCrypt();
    });
  } catch (e) {
    app().innerHTML = `<p>Error</p><button id="b">←</button>`;
    app().getElementById("b")?.addEventListener("click", showDropzone);
  }
}

function showCrypt() {
  const html = state.series
    .sort((a, b) => b.annualToll - a.annualToll)
    .map((s) => {
      const fnd = rules(s, state.series)
        .map((f) => `<span class="chip">${esc(f.message)}</span>`).join("");
      const runOut = addDays(
        s.dates[s.dates.length - 1],
        Math.round(s.amounts[s.amounts.length - 1])
      );
      return `<rv-grave id="${esc(s.key)}" name="${esc(s.label)}" cadence="${esc(s.cadence)}"
        next="${esc(runOut)}" toll="${s.annualToll.toFixed(1)}" toll-unit="d/yr"
        stability="${s.stability.toFixed(2)}" explain="${esc(s.explain)}"></rv-grave>
        ${fnd ? `<div class="findings">${fnd}</div>` : ""}`;
    })
    .join("");
  const toll = state.series.reduce((a, b) => a + b.annualToll, 0);
  app().innerHTML = `<h1>Wraith Refills</h1>
    <div>${state.series.length} meds · ${toll.toFixed(0)} d/yr</div>
    <button id="b">← New</button><rv-crypt>${html}</rv-crypt>`;
  app().getElementById("b")?.addEventListener("click", () => {
    state.series = [];
    state.occurrences = [];
    showDropzone();
  });
  app().addEventListener("rv-lay-to-rest", (e: Event) => {
    const s = state.series.find((x) => x.key === (e as any).detail.key);
    if (s) {
      const fill = s.dates[s.dates.length - 1];
      const supply = s.amounts[s.amounts.length - 1];
      const runOut = addDays(fill, Math.round(supply));
      const remind = addDays(runOut, -5);
      app().innerHTML = `<button id="b">←</button>
        <rv-lay-to-rest name="${esc(s.label)}" next-date="${esc(runOut)}"
          typical-amount="${s.typicalAmount.toFixed(0)}"
          series-key="${esc(s.key)}"></rv-lay-to-rest>
        <p>Reminder: ${esc(remind)} (5 days)</p><button id="dl">Download</button>`;
      app().getElementById("b")?.addEventListener("click", showCrypt);
      app().getElementById("dl")?.addEventListener("click", () => {
        download(writeReminderIcs({
          summary: `Refill ${s.label}`,
          date: remind,
          alarmOffset: 0,
        }), `${s.key}-reminder.ics`, "text/calendar");
      });
    }
  });
}

showDropzone();
