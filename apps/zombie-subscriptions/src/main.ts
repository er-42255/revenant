import {
  defineRevenantElements,
  parseCsv,
  mapRows,
  parseDate,
  parseAmount,
  dateOrderHint,
  detectAll,
  groupBy,
  addDays,
  writeReminderIcs,
  type Occurrence,
  type Series,
} from "@revenant/skeleton";
import { normalize } from "./normalize";
import { rules, type Finding } from "./rules";

interface State {
  rows: { date: string; description: string; amount: number }[];
  occurrences: Occurrence[];
  groups: Record<string, Occurrence[]>;
  series: Series[];
  kept: Set<string>;
  laid: Set<string>;
}

const state: State = {
  rows: [],
  occurrences: [],
  groups: {},
  series: [],
  kept: new Set(),
  laid: new Set(),
};

defineRevenantElements();

function showDropzone() {
  const html = `
    <div id="dropzone">
      <rv-dropzone>Drop bank statement CSV or click to upload</rv-dropzone>
      <button id="sample-btn">Try the sample</button>
    </div>
  `;
  document.body.innerHTML = html;

  document.querySelector("rv-dropzone")?.addEventListener("rv-file", (e: any) => {
    handleFile(e.detail.name, e.detail.text);
  });

  document.getElementById("sample-btn")?.addEventListener("click", () => {
    loadSample();
  });
}

async function loadSample() {
  try {
    const res = await fetch("samples/sample-bank.csv");
    const text = await res.text();
    handleFile("sample-bank.csv", text);
  } catch (err) {
    alert("Could not load sample");
  }
}

function handleFile(name: string, text: string) {
  try {
    const rows = parseCsv(text);
    if (rows.length === 0) {
      alert("No data found in file");
      return;
    }
    showMapping(rows);
  } catch (err) {
    alert("Error parsing CSV: " + String(err));
  }
}

function showMapping(rows: any[]) {
  const headers = Object.keys(rows[0]);

  const html = `
    <div id="mapping">
      <h2>Map your columns</h2>
      <p>Headers found: ${headers.join(", ")}</p>
      <div>
        <label>Date column: 
          <select id="date-col">
            ${headers.map((h) => `<option>${h}</option>`).join("")}
          </select>
        </label>
        <label>Description column:
          <select id="desc-col">
            ${headers.map((h) => `<option>${h}</option>`).join("")}
          </select>
        </label>
        <label>Amount column:
          <select id="amt-col">
            ${headers.map((h) => `<option>${h}</option>`).join("")}
          </select>
        </label>
        <label>Debit sign:
          <select id="sign">
            <option value="neg">Debits are negative</option>
            <option value="pos">Debits are positive</option>
          </select>
        </label>
      </div>
      <button id="confirm-map">Continue</button>
    </div>
  `;
  document.body.innerHTML = html;

  document.getElementById("confirm-map")?.addEventListener("click", () => {
    const dateCol = (document.getElementById("date-col") as any)?.value;
    const descCol = (document.getElementById("desc-col") as any)?.value;
    const amtCol = (document.getElementById("amt-col") as any)?.value;
    const sign = (document.getElementById("sign") as any)?.value;

    mapData(rows, dateCol, descCol, amtCol, sign);
  });
}

function mapData(rows: any[], dateCol: string, descCol: string, amtCol: string, sign: string) {
  let used = 0;
  let credits = 0;
  let unparseable = 0;

  const occurrences: Occurrence[] = [];

  for (const row of rows) {
    const dateStr = row[dateCol]?.trim();
    const desc = row[descCol]?.trim();
    const amtStr = row[amtCol]?.trim();

    if (!dateStr || !desc || !amtStr) {
      unparseable++;
      continue;
    }

    const date = parseDate(dateStr);
    if (!date) {
      unparseable++;
      continue;
    }

    const amount = parseAmount(amtStr);
    const isDebit = sign === "neg" ? amount < 0 : amount > 0;

    if (!isDebit) {
      credits++;
      continue;
    }

    const key = normalize(desc);
    if (!key) {
      unparseable++;
      continue;
    }

    occurrences.push({
      label: desc,
      key,
      date,
      amount: Math.abs(amount),
      unit: "money",
      source: desc,
    });

    used++;
  }

  state.occurrences = occurrences;
  state.rows = rows;

  showCrypt(used, credits, unparseable);
}

function showCrypt(usedRowCount: number, creditsRowCount: number, unparseableRowCount: number) {
  state.groups = groupBy(state.occurrences);
  const result = detectAll(state.groups, normalize);
  state.series = result.series;

  // Sort: by stability (stable first), then by annual toll (highest first)
  const graves = state.series
    .filter((s) => !state.laid.has(s.key))
    .sort((a, b) => {
      const aKept = state.kept.has(a.key) ? 1 : 0;
      const bKept = state.kept.has(b.key) ? 1 : 0;
      if (aKept !== bKept) return aKept - bKept;

      const aStable = a.stability >= 0.8 ? 1 : 0;
      const bStable = b.stability >= 0.8 ? 1 : 0;
      if (aStable !== bStable) return bStable - aStable;

      return b.annualToll - a.annualToll;
    });

  const findings: Record<string, Finding[]> = {};
  for (const s of state.series) {
    findings[s.key] = rules(s, state.series);
  }

  const totalToll = graves
    .filter((s) => !state.kept.has(s.key))
    .reduce((sum, s) => sum + s.annualToll, 0);

  let html = `
    <div id="header">
      <h2>Zombie Subscriptions</h2>
      <div id="stats">
        <strong>${graves.length}</strong> graves rising | <strong>$${totalToll.toFixed(2)}</strong>/year
        <br><small>Survey data: <a href="https://www.crresearch.com/blog/subscription-service-statistics-and-costs/" target="_blank">C+R Research: consumers underestimate by 155%</a></small>
      </div>
      <small>Rows: ${usedRowCount} used | ${creditsRowCount} credits | ${unparseableRowCount} unparseable</small>
    </div>
    <div id="crypt">
  `;

  for (const s of graves) {
    const isKept = state.kept.has(s.key);
    const sparkline = s.amounts.slice(-6).map((a) => `${a.toFixed(0)}`).join(" ");
    const finds = findings[s.key] || [];
    const findHtml = finds.map((f) => `<small>⚠ ${f.message}</small>`).join("<br>");
    const stability = s.stability >= 0.8 ? "stable" : "irregular";
    const keptBg = isKept ? " style='opacity: 0.6;'" : "";

    html += `
      <div class="grave" data-key="${s.key}"${keptBg}>
        <h3>${s.label}</h3>
        <div>Cadence: ${s.cadence} (${stability})</div>
        <div>Amount: $${s.typicalAmount.toFixed(2)} (${sparkline})</div>
        <div>Annual: <strong>$${s.annualToll.toFixed(2)}</strong></div>
        <div><small>${s.explain}</small></div>
        ${findHtml ? `<div>${findHtml}</div>` : ""}
        <div>
          <button class="lay-btn" data-key="${s.key}">Lay to rest</button>
          <button class="keep-btn" data-key="${s.key}">${isKept ? "Un-keep" : "Keep"}</button>
        </div>
      </div>
    `;
  }

  html += `</div>`;

  if (state.laid.size > 0) {
    const laidSeries = state.series.filter((s) => state.laid.has(s.key));
    const freedToll = laidSeries.reduce((sum, s) => sum + s.annualToll, 0);
    html += `
      <div class="laid-to-rest">
        <h3>⚰️ Laid to rest: $${freedToll.toFixed(2)}/year freed</h3>
        <div>${laidSeries.map((s) => s.label).join(", ")}</div>
      </div>
    `;
  }

  document.body.innerHTML = html;

  document.querySelectorAll(".lay-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const key = (e.target as any).dataset.key;
      showLayToRest(key);
    });
  });

  document.querySelectorAll(".keep-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const key = (e.target as any).dataset.key;
      if (state.kept.has(key)) {
        state.kept.delete(key);
      } else {
        state.kept.add(key);
      }
      showCrypt(usedRowCount, creditsRowCount, unparseableRowCount);
    });
  });
}

function showLayToRest(key: string) {
  const series = state.series.find((s) => s.key === key);
  if (!series) return;

  const nextDate = addDays(series.nextDate, -3);

  const html = `
    <div id="lay-modal">
      <div class="modal-content">
        <h2>Lay to rest: ${series.label}</h2>
        <p>Next charge: ${series.nextDate} (~$${series.typicalAmount.toFixed(2)})</p>
        <h3>Cancellation Checklist</h3>
        <ul>
          <li><input type="checkbox"> Find your account in app store or online</li>
          <li><input type="checkbox"> Navigate to subscriptions</li>
          <li><input type="checkbox"> Select "${series.label}"</li>
          <li><input type="checkbox"> Request cancellation</li>
          <li><input type="checkbox"> Save confirmation email</li>
          <li><input type="checkbox"> Check next statement (${nextDate})</li>
        </ul>
        <button id="download-ics">Download reminder (${nextDate})</button>
        <button id="confirm-lay">Mark laid to rest</button>
        <button id="cancel-lay">Back</button>
      </div>
    </div>
  `;

  document.body.innerHTML = html;

  document.getElementById("download-ics")?.addEventListener("click", () => {
    const ics = writeReminderIcs({
      summary: `Verify ${series.label} cancelled`,
      date: nextDate,
      alarmOffset: 0,
    });

    const blob = new Blob([ics], { type: "text/calendar" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${series.key.replace(/\s+/g, "-")}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById("confirm-lay")?.addEventListener("click", () => {
    state.laid.add(key);
    state.kept.delete(key);
    // Recalculate counts
    let usedRowCount = 0, creditsRowCount = 0, unparseableRowCount = 0;
    for (const row of state.rows) {
      if (parseDate(row.date) && parseAmount(row.description) > 0) usedRowCount++;
    }
    showCrypt(usedRowCount, creditsRowCount, unparseableRowCount);
  });

  document.getElementById("cancel-lay")?.addEventListener("click", () => {
    let usedRowCount = 0, creditsRowCount = 0, unparseableRowCount = 0;
    for (const row of state.rows) {
      if (parseDate(row.date) && parseAmount(row.description) > 0) usedRowCount++;
    }
    showCrypt(usedRowCount, creditsRowCount, unparseableRowCount);
  });
}

showDropzone();
