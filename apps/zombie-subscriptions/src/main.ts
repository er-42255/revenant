/**
 * Zombie Subscriptions — main wiring
 * Thin orchestrator: imports skeleton API and three plug-ins only.
 * No inline styles, no style attributes.
 */
import {
  defineRevenantElements,
  parseCsv,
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

// ── Formatting helpers ────────────────────────────────────────────────────────
function formatDateEnUS(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  return new Intl.DateTimeFormat("en-US", { year: "numeric", month: "short", day: "numeric" }).format(d);
}

function formatAmountEnUS(amount: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);
}

// ── Sample generation (compact inline) ────────────────────────────────────────
function generateSampleCsv(): string {
  const lines = ["# SYNTHETIC SAMPLE — FICTIONAL MERCHANTS", "Date,Description,Amount"];
  // Today: 2026-11-29. Sample goes back 14 months, ending yesterday.
  const today = new Date(2026, 10, 29); // Nov 29, 2026
  const yesterday = new Date(today); yesterday.setDate(yesterday.getDate() - 1);
  const startDate = new Date(yesterday); startDate.setMonth(startDate.getMonth() - 13);

  const subs = [
    // 8 fictional subscriptions, various cadences and features:
    // 1. Monthly with price creep: 12.99 → 17.99
    { n: "MOONLIT STREAMING", c: "m", d: 15, a: [12.99, 13.49, 13.99, 14.49, 14.99, 15.49, 15.99,
      16.49, 16.99, 17.49, 17.99, 17.99, 17.99, 17.99] },
    // 2. Monthly stable
    { n: "CRYPTCLOUD STORAGE", c: "m", d: 5, a: 8.99 },
    // 3. Monthly rising from free trial: 1.00 → 29.99
    { n: "BATWING FITNESS", c: "m", d: 1, a: [1.00, 29.99, 29.99, 29.99, 29.99, 29.99, 29.99, 29.99,
      29.99, 29.99, 29.99, 29.99, 29.99, 29.99] },
    // 4. Yearly
    { n: "GHOUL GAZETTE", c: "y", d: 20, a: 49.99 },
    // 5. & 6. Two near-identical spellings (duplicate-haunting)
    { n: "HEXBOX MUSIC", c: "m", d: 10, a: 9.99 },
    { n: "HEXBOX MUSIX", c: "m", d: 10, a: 9.99 },
    // 7. Four-weekly subscription (28 days)
    { n: "PHANTOM BACKUPS", c: "4w", a: 19.99 },
    // 8. Another monthly service
    { n: "PHANTOM ANALYTICS", c: "m", d: 8, a: 24.99 },
  ];

  for (let m = 0; m < 14; m++) {
    const md = new Date(startDate); md.setMonth(md.getMonth() + m);
    for (const s of subs) {
      if (s.c === "m") {
        const d = new Date(md.getFullYear(), md.getMonth(), (s as any).d);
        const amt = Array.isArray((s as any).a) ? (s as any).a[m] : (s as any).a;
        lines.push(`${fmt(d)},"${s.n}",${amt.toFixed(2)}`);
      } else if (s.c === "4w") {
        // Four-weekly: roughly every 28 days
        const baseDate = new Date(2026, 8, 15); // Sep 15, 2026 — first occurrence
        const daysSinceBase = Math.floor((md.getTime() - baseDate.getTime()) / 86400000);
        const occurrenceInMonth = Math.floor(daysSinceBase / 28) % 1;
        if (occurrenceInMonth < 1) {
          const d = new Date(baseDate); d.setDate(d.getDate() + Math.floor(daysSinceBase / 28) * 28);
          if (d.getMonth() === md.getMonth() && d.getFullYear() === md.getFullYear()) {
            lines.push(`${fmt(d)},"${s.n}",${(s as any).a.toFixed(2)}`);
          }
        }
      } else if (s.c === "y" && md.getMonth() === 0) {
        const d = new Date(md.getFullYear(), 0, (s as any).d);
        lines.push(`${fmt(d)},"${s.n}",${(s as any).a.toFixed(2)}`);
      }
    }
    // Rent (debit is negative, positive amount)
    const rentDate = new Date(md.getFullYear(), md.getMonth(), 1);
    lines.push(`${fmt(rentDate)},RENT PAYMENT,-1500.00`);
    // Irregular groceries (should not be detected as subscription due to low stability)
    const gd = [5, 12, 19, 26], ga = [120, 150, 90, 110, 140, 130];
    for (let i = 0; i < 4; i++) {
      const gdt = new Date(md.getFullYear(), md.getMonth(), gd[i]);
      const amt = ga[(m * 4 + i) % 6];
      lines.push(`${fmt(gdt)},"GROCERY MARKET CHAIN",-${amt}.00`);
    }
  }
  return lines.join("\n");
}

function fmt(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dy = String(d.getDate()).padStart(2, "0");
  return `${m}/${dy}/${d.getFullYear()}`;
}

// ── State ─────────────────────────────────────────────────────────────────────
interface ParsedRow { date: string; description: string; amount: number }

interface State {
  rows:        ParsedRow[];
  occurrences: Occurrence[];
  series:      Series[];
  kept:        Set<string>;
  laid:        Set<string>;
  usedCount:   number;
  creditCount: number;
  skipCount:   number;
  isSample:    boolean;
}

const state: State = {
  rows: [], occurrences: [], series: [],
  kept: new Set(), laid: new Set(),
  usedCount: 0, creditCount: 0, skipCount: 0,
  isSample: false,
};

// ── Boot ──────────────────────────────────────────────────────────────────────
defineRevenantElements();

const main = document.querySelector("main")!;

function setMain(html: string) {
  main.innerHTML = html;
}

// ── View: Dropzone ────────────────────────────────────────────────────────────
function showDropzone() {
  setMain(`
    <section class="drop-section">
      <header class="app-header">
        <h1 class="app-title">Zombie Subscriptions</h1>
        <p class="app-lead">Drop a bank statement CSV and see every subscription
          as a grave — what it costs, when it rises next, and how to lay it to rest.</p>
      </header>
      <rv-dropzone id="dropzone">Drop CSV here, or press Enter to browse</rv-dropzone>
      <p class="sample-hint">
        No statement handy?
        <button id="sample-btn" class="btn-ghost">Try the sample</button>
      </p>
      <p class="privacy-note">
        Files never leave your device. CSP <code>connect-src 'none'</code> blocks all network.
      </p>
    </section>
  `);

  main.querySelector("rv-dropzone")?.addEventListener("rv-file", (e: Event) => {
    const { name, text } = (e as CustomEvent<{ name: string; text: string }>).detail;
    handleFile(name, text, false);
  });

  main.querySelector("#sample-btn")?.addEventListener("click", () => {
    handleFile("sample-bank.csv", generateSampleCsv(), true);
  });
}

// ── View: Column mapping ──────────────────────────────────────────────────────
function showMapping(csvRows: Record<string, string>[]) {
  const headers = Object.keys(csvRows[0]);
  const optionHtml = headers.map((h) => `<option value="${esc(h)}">${esc(h)}</option>`).join("");
  const dateVals = headers.flatMap((h) => csvRows.slice(0, 20).map((r) => r[h]));
  const hint = dateOrderHint(dateVals.filter(Boolean));

  // Auto-select likely columns by heuristic names
  const likely = (pat: RegExp) => headers.find((h) => pat.test(h.toLowerCase())) ?? headers[0];
  const dateDef   = likely(/date/);
  const descDef   = likely(/desc|merchant|payee|name/);
  const amtDef    = likely(/amount|amt|sum|debit|credit/);

  setMain(`
    <section class="map-section">
      <h2 class="section-title">Map columns</h2>
      <p class="section-lead">Tell us which columns hold the date, merchant, and amount.</p>
      <form id="map-form" class="map-form" novalidate>
        <label class="field-label">Date column
          <select id="date-col" class="field-select">${optionHtml}</select>
        </label>
        <label class="field-label">Description column
          <select id="desc-col" class="field-select">${optionHtml}</select>
        </label>
        <label class="field-label">Amount column
          <select id="amt-col" class="field-select">${optionHtml}</select>
        </label>
        <label class="field-label">Debit sign convention
          <select id="sign" class="field-select">
            <option value="neg">Debits are negative (−150.00)</option>
            <option value="pos">Debits are positive (150.00)</option>
          </select>
        </label>
        ${hint !== "unknown" ? buildHintNote(hint) : ""}
        <button type="submit" class="btn-primary">Find zombies</button>
      </form>
    </section>
  `);

  // Apply defaults
  (main.querySelector("#date-col") as HTMLSelectElement).value = dateDef;
  (main.querySelector("#desc-col") as HTMLSelectElement).value = descDef;
  (main.querySelector("#amt-col")  as HTMLSelectElement).value = amtDef;

  main.querySelector("#map-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const dateCol = (main.querySelector("#date-col") as HTMLSelectElement).value;
    const descCol = (main.querySelector("#desc-col") as HTMLSelectElement).value;
    const amtCol  = (main.querySelector("#amt-col")  as HTMLSelectElement).value;
    const sign    = (main.querySelector("#sign")      as HTMLSelectElement).value;
    mapData(csvRows, dateCol, descCol, amtCol, sign);
  });
}

// ── Data mapping ──────────────────────────────────────────────────────────────
function mapData(
  csvRows: Record<string, string>[],
  dateCol: string, descCol: string, amtCol: string, sign: string
) {
  let used = 0, credits = 0, skipped = 0;
  const occurrences: Occurrence[] = [];

  for (const row of csvRows) {
    const dateStr = row[dateCol]?.trim();
    const desc    = row[descCol]?.trim();
    const amtStr  = row[amtCol]?.trim();

    if (!dateStr || !desc || !amtStr) { skipped++; continue; }

    const date = parseDate(dateStr);
    if (!date) { skipped++; continue; }

    const rawAmt = parseAmount(amtStr);
    const isDebit = sign === "neg" ? rawAmt < 0 : rawAmt > 0;
    if (!isDebit) { credits++; continue; }

    const key = normalize(desc);
    if (!key) { skipped++; continue; }

    occurrences.push({
      label: desc, key, date, amount: Math.abs(rawAmt), unit: "money", source: desc });
    used++;
  }

  state.occurrences = occurrences;
  state.usedCount   = used;
  state.creditCount = credits;
  state.skipCount   = skipped;

  computeAndShowCrypt();
}

// ── Compute series then render crypt ──────────────────────────────────────────
function computeAndShowCrypt() {
  const groups = groupBy(state.occurrences);
  state.series = detectAll(groups, normalize).series;
  // For sample, mark RENT PAYMENT as kept by default
  if (state.isSample) {
    state.kept.add("RENT PAYMENT");
  }
  showCrypt();
}

// ── View: Crypt (main graveyard) ──────────────────────────────────────────────
function showCrypt() {
  const findings: Record<string, Finding[]> = {};
  for (const s of state.series) findings[s.key] = rules(s, state.series);

  const visible = state.series
    .filter((s) => !state.laid.has(s.key))
    .sort((a, b) => {
      // Kept items last
      const ak = state.kept.has(a.key) ? 1 : 0;
      const bk = state.kept.has(b.key) ? 1 : 0;
      if (ak !== bk) return ak - bk;
      // Stable first
      const as = a.stability >= 0.8 ? 1 : 0;
      const bs = b.stability >= 0.8 ? 1 : 0;
      if (as !== bs) return bs - as;
      return b.annualToll - a.annualToll;
    });

  const activeToll = visible
    .filter((s) => !state.kept.has(s.key))
    .reduce((sum, s) => sum + s.annualToll, 0);

  const laid = state.series.filter((s) => state.laid.has(s.key));
  const laidToll = laid.reduce((sum, s) => sum + s.annualToll, 0);

  // Months span: earliest to latest date across all occurrences
  let earliestDate = "";
  let latestDate   = "";
  for (const o of state.occurrences) {
    if (!earliestDate || o.date < earliestDate) earliestDate = o.date;
    if (!latestDate   || o.date > latestDate)   latestDate   = o.date;
  }
  const monthsSpan = earliestDate && latestDate
    ? monthDiff(earliestDate, latestDate)
    : 0;

  // Build grave elements HTML
  const gravesHtml = visible.map((s) => {
    const isKept = state.kept.has(s.key);
    const seriesFindings = findings[s.key] ?? [];
    const findingChips = seriesFindings
      .map((f) => `<span class="finding-chip">${esc(f.message)}</span>`)
      .join("");
    const keptClass = isKept ? " grave-kept" : "";
    const findingsHtml = seriesFindings.length > 0 ? buildFindingsRow(s.key, findingChips) : "";
    return `
      <rv-grave
        id="${esc(s.key)}"
        name="${esc(s.label)}"
        cadence="${esc(s.cadence)}"
        next="${esc(s.nextDate)}"
        toll="${s.annualToll.toFixed(2)}"
        toll-unit="$"
        stability="${s.stability.toFixed(3)}"
        explain="${esc(s.explain)}"
        class="grave-card${keptClass}"
      ></rv-grave>
      ${findingsHtml}
    `;
  }).join("");

  const laidHtml = laid.length > 0 ? `
    <section class="laid-section">
      <h3 class="laid-title">⚰ Laid to rest — $${laidToll.toFixed(2)}/yr freed</h3>
      <ul class="laid-list">
        ${laid.map((s) => `<li>${esc(s.label)}</li>`).join("")}
      </ul>
    </section>
  ` : "";

  const risingSoonHtml = buildRisingChips(visible);

  setMain(`
    <header class="crypt-header">
      <div class="crypt-title-row">
        <h1 class="app-title">Zombie Subscriptions</h1>
        <button id="back-btn" class="btn-ghost">← Load another file</button>
      </div>
      <div class="crypt-stats">
        <span class="stat-pill stat-graves">
          ${visible.length} grave${visible.length !== 1 ? "s" : ""} rising
        </span>
        <span class="stat-pill stat-toll">$${activeToll.toFixed(2)}/yr</span>
        <span class="stat-pill stat-span">
          ${monthsSpan} month${monthsSpan !== 1 ? "s" : ""} of data
        </span>
      </div>
      ${risingSoonHtml}
      <p class="row-counts">
        Rows: ${state.usedCount} used · ${state.creditCount} credits ·
        ${state.skipCount} unparseable
      </p>
      <p class="cr-cite">
        C&amp;R Research 2022: consumers underestimate subscription spending
        by 155% ($86 estimated vs $219 actual).
        <a href="https://www.crresearch.com/blog/subscription-service-statistics-and-costs/"
          target="_blank" rel="noopener">Source</a>
      </p>
    </header>
    <rv-crypt id="crypt">
      ${gravesHtml}
    </rv-crypt>
    ${laidHtml}
  `);

  // Event: lay to rest
  main.addEventListener("rv-lay-to-rest", (e: Event) => {
    const key = (e as CustomEvent<{ key: string }>).detail.key;
    const series = state.series.find((s) => s.key === key);
    if (series) showLayToRest(series);
  }, { once: false });

  // Event: keep
  main.addEventListener("rv-keep", (e: Event) => {
    const key = (e as CustomEvent<{ key: string }>).detail.key;
    if (state.kept.has(key)) {
      state.kept.delete(key);
    } else {
      state.kept.add(key);
    }
    showCrypt();
  });

  main.querySelector("#back-btn")?.addEventListener("click", () => {
    state.rows = []; state.occurrences = []; state.series = [];
    state.kept.clear(); state.laid.clear();
    state.usedCount = 0; state.creditCount = 0; state.skipCount = 0;
    state.isSample = false;
    showDropzone();
  });
}

// ── View: Lay to rest ─────────────────────────────────────────────────────────
function showLayToRest(series: Series) {
  const reminderDate = addDays(series.nextDate, -3);

  setMain(`
    <section class="ltr-section">
      <button id="ltr-back" class="btn-ghost">← Back to graveyard</button>
      <rv-lay-to-rest
        name="${esc(series.label)}"
        next-date="${esc(series.nextDate)}"
        typical-amount="${series.typicalAmount.toFixed(2)}"
        series-key="${esc(series.key)}"
      ></rv-lay-to-rest>
      <p class="reminder-note">
        A reminder will be set for <strong>${esc(formatDateEnUS(reminderDate))}</strong>
        — 3 days before the next charge.
      </p>
    </section>
  `);

  main.querySelector("#ltr-back")?.addEventListener("click", () => showCrypt());

  main.addEventListener("rv-confirmed-lay", (e: Event) => {
    const key = (e as CustomEvent<{ key: string }>).detail.key;
    state.laid.add(key);
    state.kept.delete(key);
    showCrypt();
  }, { once: true });

  main.addEventListener("rv-ics-download", (e: Event) => {
    const { key, icsText } = (e as CustomEvent<{ key: string; icsText: string }>).detail;
    // rv-lay-to-rest triggers its own download; we also honour writeReminderIcs for the
    // 3-days-before date as the spec requires.
    const ics = writeReminderIcs({
      summary: `Verify ${series.label} cancelled`,
      date: reminderDate,
      alarmOffset: 0,
    });
    triggerDownload(ics, `${key.replace(/\s+/g, "-")}-reminder.ics`, "text/calendar");
    // suppress unused warning
    void icsText;
  }, { once: true });

  main.addEventListener("rv-keep", (e: Event) => {
    const key = (e as CustomEvent<{ key: string }>).detail.key;
    state.kept.add(key);
    showCrypt();
  }, { once: true });
}

function buildHintNote(hint: string): string {
  return `<p class="hint-note">Date format hint: <strong>${hint}</strong></p>`;
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function handleFile(name: string, text: string, isSample: boolean) {
  // Strip comment lines (lines starting with #)
  const cleaned = text.split("\n").filter((l) => !l.trimStart().startsWith("#")).join("\n");
  void name;
  try {
    const rows = parseCsv(cleaned);
    if (rows.length === 0) {
      showError("No data found in file — is it a valid CSV?");
      return;
    }
    state.isSample = isSample;
    if (isSample) {
      // For sample: prefill mapping and skip form
      mapData(rows, "Date", "Description", "Amount", "pos");
    } else {
      // For user files: show mapping form
      showMapping(rows);
    }
  } catch (err) {
    showError("Could not parse CSV: " + String(err));
  }
}

function showError(msg: string) {
  setMain(`
    <section class="error-section">
      <p class="error-msg">${esc(msg)}</p>
      <button id="err-back" class="btn-ghost">← Try again</button>
    </section>
  `);
  main.querySelector("#err-back")?.addEventListener("click", () => showDropzone());
}

function buildRisingChips(series: Series[]): string {
  const today = new Date().toISOString().slice(0, 10);
  const soon  = series.filter((s) => !state.kept.has(s.key) && s.nextDate > today).slice(0, 4);
  if (soon.length === 0) return "";
  const chips = soon
    .map((s) => `<rv-rising date="${esc(s.nextDate)}" label="${esc(s.label)}"></rv-rising>`)
    .join("");
  return `<div class="rising-chips">${chips}</div>`;
}

function buildFindingsRow(key: string, chips: string): string {
  return `<div class="findings-row" data-key="${esc(key)}">${chips}</div>`;
}

function monthDiff(from: string, to: string): number {
  const [fy, fm] = from.split("-").map(Number);
  const [ty, tm] = to.split("-").map(Number);
  return Math.max(1, (ty - fy) * 12 + (tm - fm) + 1);
}

function triggerDownload(text: string, filename: string, type: string) {
  const blob = new Blob([text], { type });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

function esc(s: string): string {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ── Start ─────────────────────────────────────────────────────────────────────
showDropzone();
