/**
 * Wraith Refills — main orchestrator
 * Pharmacy refill tracker using REVENANT skeleton
 * Not medical advice.
 */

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
import { rules, type Finding } from "./rules";

defineRevenantElements();

interface State {
  occurrences: Occurrence[];
  series: Series[];
  today: string;
}

const state: State = {
  occurrences: [],
  series: [],
  today: new Date().toISOString().slice(0, 10),
};

function getApp(): HTMLElement {
  return document.querySelector("main") || document.body;
}

function showDropzone() {
  const app = getApp();
  app.innerHTML = `
    <section class="drop-section">
      <header>
        <h1>Wraith Refills</h1>
        <p>Upload a pharmacy refill history CSV to detect medication patterns.</p>
        <p><strong>Not medical advice.</strong> Synthetic data only.</p>
      </header>
      <rv-dropzone id="dz">Drop CSV or click to browse</rv-dropzone>
      <button id="sample-btn">Try sample</button>
    </section>
  `;

  document.querySelector<any>("#dz")?.addEventListener("rv-file", (e: any) =>
    handleFile(e.detail.text)
  );
  document.getElementById("sample-btn")?.addEventListener("click", () =>
    handleFile(genSampleCsv())
  );
}

function genSampleCsv(): string {
  const lines = [
    "# SYNTHETIC SAMPLE — FICTIONAL MEDICATIONS",
    "Date,Medication,Days Supply",
  ];

  const meds = [
    { name: "Aspirin", interval: 90 },
    { name: "Lisinopril", interval: 30 },
    { name: "Metformin", interval: 60 },
    { name: "Vitamin D", interval: 180 },
    { name: "Ibuprofen", interval: 45 },
  ];

  let d = new Date(2025, 0, 15);
  for (let i = 0; i < 20; i++) {
    for (const m of meds) {
      const days = Math.round(m.interval * (0.9 + Math.random() * 0.2));
      lines.push(`${fmt(d)},"${m.name}",${days}`);
      const nextFill = Math.round(m.interval * (0.8 + Math.random() * 0.4));
      d = new Date(d.getTime() + nextFill * 24 * 60 * 60 * 1000);
    }
  }
  return lines.join("\n");
}

function fmt(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dy = String(d.getDate()).padStart(2, "0");
  return `${m}/${dy}/${d.getFullYear()}`;
}

function handleFile(text: string) {
  try {
    const rows = parseCsv(text);
    if (rows.length < 2) throw new Error("No data");
    showMapping(rows);
  } catch (e) {
    getApp().innerHTML =
      `<p>Error: ${esc(String(e))}</p><button id="back">← Try again</button>`;
    document.getElementById("back")?.addEventListener("click", showDropzone);
  }
}

function showMapping(rows: Record<string, string>[]) {
  const headers = Object.keys(rows[0]);
  const opts = headers
    .map((h) => `<option value="${esc(h)}">${esc(h)}</option>`)
    .join("");

  const likely = (pat: RegExp) =>
    headers.find((h) => pat.test(h.toLowerCase())) ?? headers[0];

  const app = getApp();
  app.innerHTML = `
    <section class="map-section">
      <h2>Map columns</h2>
      <form id="map-form">
        <label>Date: <select id="date-col">${opts}</select></label>
        <label>Medication: <select id="med-col">${opts}</select></label>
        <label>Days Supply: <select id="supply-col">${opts}</select></label>
        <button type="submit">Analyze</button>
      </form>
    </section>
  `;

  const dateCol = app.querySelector("#date-col") as HTMLSelectElement;
  const medCol = app.querySelector("#med-col") as HTMLSelectElement;
  const supplyCol = app.querySelector("#supply-col") as HTMLSelectElement;

  dateCol.value = likely(/date/);
  medCol.value = likely(/med|drug|name/);
  supplyCol.value = likely(/supply|days|qty|quantity/);

  app.querySelector("#map-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    parseData(rows, dateCol.value, medCol.value, supplyCol.value);
  });
}

function parseData(
  rows: Record<string, string>[],
  dateCol: string,
  medCol: string,
  supplyCol: string
) {
  const occs: Occurrence[] = [];

  for (const row of rows) {
    const dateStr = row[dateCol]?.trim();
    const medName = row[medCol]?.trim();
    const supplyStr = row[supplyCol]?.trim();

    if (!dateStr || !medName || !supplyStr) continue;

    const date = parseDate(dateStr);
    if (!date) continue;

    const daysSupply = parseFloat(supplyStr);
    if (isNaN(daysSupply) || daysSupply <= 0) continue;

    const key = normalize(medName);
    occs.push({
      label: medName,
      key,
      date,
      amount: daysSupply,
      unit: "days",
      source: medName,
    });
  }

  if (occs.length === 0) {
    getApp().innerHTML =
      `<p>No valid rows found</p><button id="back">← Try again</button>`;
    document.getElementById("back")?.addEventListener("click", showDropzone);
    return;
  }

  state.occurrences = occs;
  const groups = groupBy(occs);
  state.series = detectAll(groups, normalize).series;
  showCrypt();
}

function showCrypt() {
  const findings: Record<string, Finding[]> = {};
  for (const s of state.series) {
    findings[s.key] = rules(s, state.series);
  }

  const visible = state.series.sort(
    (a, b) => b.annualToll - a.annualToll
  );

  const toll = visible.reduce((sum, s) => sum + s.annualToll, 0);

  const gravesHtml = visible
    .map((s) => {
      const fnd = findings[s.key] ?? [];
      const chips = fnd
        .map((f) => `<span class="chip">${esc(f.message)}</span>`)
        .join("");
      const nextRunOut = addDays(
        s.dates[s.dates.length - 1],
        Math.round(s.amounts[s.amounts.length - 1])
      );
      return `
        <rv-grave
          id="${esc(s.key)}"
          name="${esc(s.label)}"
          cadence="${esc(s.cadence)}"
          next="${esc(nextRunOut)}"
          toll="${s.annualToll.toFixed(2)}"
          toll-unit="days/yr"
          stability="${s.stability.toFixed(3)}"
          explain="${esc(s.explain)}"
        ></rv-grave>
        ${chips ? `<div class="findings">${chips}</div>` : ""}
      `;
    })
    .join("");

  const app = getApp();
  app.innerHTML = `
    <header>
      <h1>Wraith Refills</h1>
      <div class="stats">
        ${visible.length} medications · ${toll.toFixed(0)} days/yr covered
      </div>
      <button id="back-btn">← Load another</button>
    </header>
    <rv-crypt>${gravesHtml}</rv-crypt>
  `;

  app.addEventListener("rv-lay-to-rest", (e: Event) => {
    const key = (e as any).detail.key;
    const series = state.series.find((s) => s.key === key);
    if (series) showLayToRest(series);
  });

  document.getElementById("back-btn")?.addEventListener("click", () => {
    state.occurrences = [];
    state.series = [];
    showDropzone();
  });
}

function showLayToRest(series: Series) {
  const nextFill = series.dates[series.dates.length - 1];
  const lastSupply = series.amounts[series.amounts.length - 1];
  const predictedRunOut = addDays(nextFill, Math.round(lastSupply));
  const reminderDate = addDays(predictedRunOut, -5);

  const app = getApp();
  app.innerHTML = `
    <section class="ltr-section">
      <button id="ltr-back">← Back</button>
      <rv-lay-to-rest
        name="${esc(series.label)}"
        next-date="${esc(predictedRunOut)}"
        typical-amount="${series.typicalAmount.toFixed(0)}"
        series-key="${esc(series.key)}"
      ></rv-lay-to-rest>
      <p>Reminder set for <strong>${esc(reminderDate)}</strong>
        (5 days before run-out)</p>
      <button id="download-ics">Download reminder</button>
    </section>
  `;

  document.getElementById("ltr-back")?.addEventListener("click", () => showCrypt());
  document.getElementById("download-ics")?.addEventListener("click", () => {
    const ics = writeReminderIcs({
      summary: `Refill ${series.label}`,
      date: reminderDate,
      alarmOffset: 0,
    });
    download(ics, `${series.key}-reminder.ics`, "text/calendar");
  });
}

function download(text: string, name: string, type: string) {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

function esc(s: string): string {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

showDropzone();
