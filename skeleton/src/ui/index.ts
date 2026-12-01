/**
 * UI Kit: Custom elements for REVENANT
 * All elements use shadow DOM and CSS custom properties.
 * No inline style= attributes anywhere.
 * Theme: moonlit graveyard — deep ink bg, bone-white cards, moss-green accent,
 * candle-amber highlight.
 */

// ─── Theme defaults and shared base CSS ───────────────────────────────────────
// The --rv-* variables are inherited from the page. Declaring them on :host here
// would override the app's theme, so the defaults live in a document-level sheet
// with zero specificity (:where(:root)); any app :root rule wins over it.
const THEME_DEFAULTS = `
  :where(:root) {
    --rv-bg:      #0d1117;
    --rv-bg2:     #161b22;
    --rv-fg:      #e8dfd0;
    --rv-accent:  #4a7c59;
    --rv-on-accent: #ffffff;
    --rv-amber:   #c8923a;
    --rv-muted:   #6e7681;
    --rv-danger:  #c0392b;
    --rv-border:  #30363d;
    --rv-radius:  6px;
    --rv-shadow:  0 4px 24px rgba(0,0,0,0.6);
  }`;

function adoptThemeDefaults() {
  if (typeof document === "undefined" || !("adoptedStyleSheets" in document)) return;
  if (typeof CSSStyleSheet === "undefined" || !("replaceSync" in CSSStyleSheet.prototype)) return;
  const defaults = new CSSStyleSheet();
  defaults.replaceSync(THEME_DEFAULTS);
  document.adoptedStyleSheets = [defaults, ...document.adoptedStyleSheets];
}

const BASE = `
  :host {
    font-family: system-ui, sans-serif;
    color: var(--rv-fg);
  }
  *, *::before, *::after { box-sizing: border-box; }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }
`;

function sheet(css: string): CSSStyleSheet | null {
  if (typeof CSSStyleSheet !== "undefined" && "replaceSync" in CSSStyleSheet.prototype) {
    const s = new CSSStyleSheet();
    s.replaceSync(BASE + css);
    return s;
  }
  return null;
}

function styleEl(css: string): HTMLStyleElement {
  const el = document.createElement("style");
  el.textContent = BASE + css;
  return el;
}

function applyStyles(root: ShadowRoot, css: string) {
  const s = sheet(css);
  if (s) {
    root.adoptedStyleSheets = [s];
  } else {
    root.prepend(styleEl(css));
  }
}

// ─── rv-dropzone ──────────────────────────────────────────────────────────────
/**
 * File drop zone. Emits CustomEvent "rv-file" with detail { name, text }.
 * Keyboard: Enter / Space opens file picker.
 */

/** A YYYY-MM-DD (or date-time) value as an en-US date; "unknown" when it is not a date. */
function fmtDay(value: string, month: "short" | "long"): string {
  const d = new Date(value.slice(0, 10) + "T00:00:00");
  if (isNaN(d.getTime())) return "unknown";
  return new Intl.DateTimeFormat("en-US", { year: "numeric", month, day: "numeric" }).format(d);
}

/** How a cadence reads on a card. */
const CADENCE_LABEL: Record<string, string> = {
  weekly: "weekly", biweekly: "every two weeks", fourweekly: "every four weeks",
  monthly: "monthly", quarterly: "quarterly", yearly: "yearly",
};

export class RvDropzone extends HTMLElement {
  #input!: HTMLInputElement;

  constructor() { super(); this.attachShadow({ mode: "open" }); }

  connectedCallback() {
    const root = this.shadowRoot!;
    applyStyles(root, `
      :host {
        display: block;
        border: 2px dashed var(--rv-accent);
        border-radius: var(--rv-radius);
        background: var(--rv-bg2);
        padding: 2.5rem 2rem;
        text-align: center;
        cursor: pointer;
        transition: background 0.2s, border-color 0.2s;
      }
      :host([drag]) {
        background: color-mix(in srgb, var(--rv-accent) 15%, transparent);
        border-color: var(--rv-amber);
      }
      :host(:focus-visible) { outline: 3px solid var(--rv-amber); outline-offset: 2px; }
      .icon { font-size: 2.5rem; display: block; margin-bottom: 0.5rem; }
      p { margin: 0; color: var(--rv-fg); font-size: 0.95rem; }
      .hint { color: var(--rv-muted); font-size: 0.8rem; margin-top: 0.25rem; }
    `);

    // accept="csv" or accept="ics" narrows the hint and the picker; no attribute = both.
    const kind = (this.getAttribute("accept") ?? "").toLowerCase();
    const hint = kind === "csv" ? "CSV file" : kind === "ics" ? "ICS calendar file" : "CSV or ICS";
    root.innerHTML += `
      <span class="icon" aria-hidden="true">⚰️</span>
      <p><slot>Drop a file here, or press Enter to browse</slot></p>
      <p class="hint">${hint} — nothing leaves your device</p>
    `;

    this.#input = document.createElement("input");
    this.#input.type = "file";
    this.#input.accept = kind === "csv" ? ".csv,text/csv"
      : kind === "ics" ? ".ics,text/calendar" : ".csv,.ics,text/csv,text/calendar";
    this.#input.setAttribute("aria-hidden", "true");
    this.#input.tabIndex = -1;
    Object.assign(this.#input.style, { position: "absolute", opacity: "0", pointerEvents: "none" });
    this.append(this.#input);

    this.setAttribute("role", "button");
    this.setAttribute("tabindex", "0");

    this.addEventListener("dragover",  (e) => { e.preventDefault(); this.toggleAttribute("drag", true); });
    this.addEventListener("dragleave", () => this.toggleAttribute("drag", false));
    this.addEventListener("drop",      (e) => {
      e.preventDefault();
      this.toggleAttribute("drag", false);
      this.#readFiles(e.dataTransfer?.files);
    });
    this.addEventListener("click", () => this.#input.click());
    this.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); this.#input.click(); }
    });
    this.#input.addEventListener("change", () => this.#readFiles(this.#input.files ?? undefined));
  }

  #readFiles(files?: FileList | null) {
    if (!files) return;
    for (const file of files) {
      const reader = new FileReader();
      reader.onload = () => {
        this.dispatchEvent(new CustomEvent("rv-file", {
          bubbles: true, composed: true,
          detail: { name: file.name, text: reader.result as string },
        }));
      };
      reader.readAsText(file);
    }
  }
}

// ─── rv-crypt ─────────────────────────────────────────────────────────────────
/**
 * Container that lays out rv-grave cards in a responsive grid.
 */
export class RvCrypt extends HTMLElement {
  constructor() { super(); this.attachShadow({ mode: "open" }); }

  connectedCallback() {
    applyStyles(this.shadowRoot!, `
      :host { display: block; }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 1.25rem;
      }
    `);
    this.shadowRoot!.innerHTML += `<div class="grid" role="list"><slot></slot></div>`;
  }
}

// ─── rv-grave ─────────────────────────────────────────────────────────────────
/**
 * Tombstone card for one recurring series.
 *
 * Observed attributes:
 *   name        — display label
 *   cadence     — weekly / monthly / etc.
 *   next        — YYYY-MM-DD next occurrence
 *   toll        — numeric toll (money amount or hours)
 *   toll-unit   — "$" (default) | "hrs/yr" | any string
 *   stability   — 0–1 float; ≥0.8 = stable
 *   explain     — one-line detection summary
 *
 * Fires rv-lay-to-rest { key } and rv-keep { key } bubbling events.
 */
export class RvGrave extends HTMLElement {
  static observedAttributes = ["name","cadence","next","toll","toll-unit","toll-label",
    "next-label","lay-label","keep-label","stability","explain"];

  // Also settable as a property object for programmatic use
  set data(val: { key: string; label: string; amount: number; cadence: string }) {
    this.setAttribute("name", val.label);
    this.setAttribute("cadence", val.cadence);
    this.setAttribute("toll", String(val.amount));
  }

  constructor() { super(); this.attachShadow({ mode: "open" }); }

  connectedCallback() { this.#render(); }
  attributeChangedCallback() { if (this.isConnected) this.#render(); }

  #render() {
    const root = this.shadowRoot!;
    const name     = this.getAttribute("name")     ?? "Unknown";
    const cadence  = this.getAttribute("cadence")  ?? "?";
    const next     = this.getAttribute("next")     ?? "";
    const toll     = parseFloat(this.getAttribute("toll") ?? "0");
    const unit     = this.getAttribute("toll-unit") ?? "$";
    const tollLabel = this.getAttribute("toll-label") ?? "Annual toll";
    const nextLabel = this.getAttribute("next-label") ?? "Next rising";
    // An empty lay-label or keep-label hides that button.
    const layLabel  = this.getAttribute("lay-label")  ?? "Lay to rest";
    const keepLabel = this.getAttribute("keep-label") ?? "Still alive — keep";
    const cadenceText = CADENCE_LABEL[cadence] ?? cadence;
    const stab     = parseFloat(this.getAttribute("stability") ?? "1");
    const explain  = this.getAttribute("explain")  ?? "";
    const key      = this.id || name;

    const isStable   = stab >= 0.8;
    const stabLabel  = isStable ? "stable" : "irregular";
    const stabColour = isStable ? "var(--rv-accent)" : "var(--rv-amber)";

    const tollDisplay = unit === "$"
      ? `$${toll.toFixed(2)}/yr`
      : `${toll} ${unit}`;

    const nextDisplay = next ? fmtDay(next, "short") : "unknown";

    applyStyles(root, `
      :host {
        display: block;
        background: var(--rv-bg2);
        border: 1px solid var(--rv-border);
        border-radius: var(--rv-radius);
        box-shadow: var(--rv-shadow);
        overflow: hidden;
        transition: transform 0.15s;
      }
      :host(:hover) { transform: translateY(-2px); }
      article { display: flex; flex-direction: column; height: 100%; }
      .findings { display: flex; flex-wrap: wrap; gap: 0 0.35rem; }
      ::slotted([slot="finding"]) { margin-top: 0.5rem; }
      @media (prefers-reduced-motion: no-preference) {
        :host { animation: grave-rise 0.4s ease both; }
      }
      @keyframes grave-rise {
        from { opacity: 0; transform: translateY(8px); }
        to   { opacity: 1; transform: translateY(0); }
      }
      .stone {
        background: linear-gradient(160deg,
          color-mix(in srgb, var(--rv-bg2) 88%, var(--rv-fg)) 0%, var(--rv-bg2) 100%);
        border-bottom: 1px solid var(--rv-border);
        padding: 1.25rem 1rem 0.75rem;
        position: relative;
      }
      .stone::before {
        content: "";
        display: block;
        width: 60px; height: 8px;
        background: var(--rv-accent);
        border-radius: 4px 4px 0 0;
        margin: 0 auto 0.75rem;
        opacity: 0.7;
      }
      .name {
        font-size: 1.1rem;
        font-weight: 700;
        color: var(--rv-fg);
        text-align: center;
        margin: 0 0 0.25rem;
      }
      .cadence {
        text-align: center;
        font-size: 0.8rem;
        color: var(--rv-muted);
        letter-spacing: 0.05em;
        text-transform: uppercase;
      }
      .body { padding: 1rem; flex: 1; }
      .row {
        display: flex;
        justify-content: space-between;
        align-items: baseline;
        margin-bottom: 0.4rem;
        font-size: 0.9rem;
      }
      .row dt { color: var(--rv-muted); }
      .row dd { margin: 0; font-weight: 600; color: var(--rv-fg); }
      .toll-value { color: var(--rv-amber); font-size: 1.1rem; }
      .stability-badge {
        display: inline-block;
        padding: 0.1rem 0.5rem;
        border-radius: 999px;
        font-size: 0.75rem;
        font-weight: 600;
        background: color-mix(in srgb, ${stabColour} 20%, transparent);
        color: ${stabColour};
        border: 1px solid ${stabColour};
      }
      .explain {
        font-size: 0.75rem;
        color: var(--rv-muted);
        margin: 0.5rem 0 0;
        font-style: italic;
      }
      .actions {
        display: flex;
        gap: 0.5rem;
        padding: 0.75rem 1rem;
        border-top: 1px solid var(--rv-border);
        background: color-mix(in srgb, var(--rv-bg) 55%, transparent);
      }
      button {
        flex: 1;
        padding: 0.5rem 0.75rem;
        border: 1px solid var(--rv-border);
        border-radius: var(--rv-radius);
        background: transparent;
        color: var(--rv-fg);
        font-size: 0.85rem;
        cursor: pointer;
        transition: background 0.15s;
      }
      button:hover { background: color-mix(in srgb, var(--rv-fg) 8%, transparent); }
      button:focus-visible { outline: 3px solid var(--rv-amber); outline-offset: 2px; }
      .btn-lay {
        border-color: var(--rv-danger);
        color: var(--rv-danger);
      }
      .btn-lay:hover { background: color-mix(in srgb, var(--rv-danger) 15%, transparent); }
      .btn-keep {
        border-color: var(--rv-accent);
        color: var(--rv-accent);
      }
      .btn-keep:hover { background: color-mix(in srgb, var(--rv-accent) 15%, transparent); }
    `);

    root.innerHTML = `
      <article role="listitem" aria-label="${esc(name)} — ${esc(cadenceText)}">
        <div class="stone">
          <h3 class="name">${esc(name)}</h3>
          <p class="cadence">${esc(cadenceText)}</p>
        </div>
        <div class="body">
          <dl>
            <div class="row">
              <dt>${esc(nextLabel)}</dt>
              <dd>${esc(nextDisplay)}</dd>
            </div>
            <div class="row">
              <dt>${esc(tollLabel)}</dt>
              <dd class="toll-value">${esc(tollDisplay)}</dd>
            </div>
            <div class="row">
              <dt>Stability</dt>
              <dd><span class="stability-badge">${esc(stabLabel)}</span></dd>
            </div>
          </dl>
          ${explain ? `<p class="explain">${esc(explain)}</p>` : ""}
          <div class="findings"><slot name="finding"></slot></div>
        </div>
        <div class="actions">
          ${layLabel ? `<button class="btn-lay" data-key="${esc(key)}">${esc(layLabel)}</button>` : ""}
          ${keepLabel ? `<button class="btn-keep" data-key="${esc(key)}">${esc(keepLabel)}</button>` : ""}
        </div>
      </article>
    `;

    root.querySelector(".btn-lay")?.addEventListener("click", () => {
      this.dispatchEvent(new CustomEvent("rv-lay-to-rest", {
        bubbles: true, composed: true, detail: { key },
      }));
    });
    root.querySelector(".btn-keep")?.addEventListener("click", () => {
      this.dispatchEvent(new CustomEvent("rv-keep", {
        bubbles: true, composed: true, detail: { key },
      }));
    });
  }
}

// ─── rv-rising ────────────────────────────────────────────────────────────────
/**
 * Countdown chip to the next occurrence.
 * Attributes: date (YYYY-MM-DD), label
 */
export class RvRising extends HTMLElement {
  static observedAttributes = ["date","label"];

  constructor() { super(); this.attachShadow({ mode: "open" }); }
  connectedCallback() { this.#render(); }
  attributeChangedCallback() { if (this.isConnected) this.#render(); }

  #render() {
    const root   = this.shadowRoot!;
    const label  = this.getAttribute("label") ?? "";
    const dateAt = this.getAttribute("date")  ?? "";

    let countdown = "";
    if (dateAt) {
      const ms = new Date(dateAt.slice(0, 10) + "T00:00:00").getTime() - Date.now();
      const days = Math.ceil(ms / 86_400_000);
      countdown = days > 0 ? `in ${days} day${days === 1 ? "" : "s"}`
                : days === 0 ? "today"
                : "past due";
    }

    applyStyles(root, `
      :host {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.35rem 0.75rem;
        background: color-mix(in srgb, var(--rv-amber) 15%, transparent);
        border: 1px solid var(--rv-amber);
        border-radius: 999px;
        font-size: 0.85rem;
      }
      .label { color: var(--rv-fg); }
      .count { color: var(--rv-amber); font-weight: 700; }
      .slot-wrap { display: contents; }
    `);

    root.innerHTML = `
      <span class="label">${esc(label)}<slot></slot></span>
      ${countdown ? `<span class="count" aria-label="next occurrence">${esc(countdown)}</span>` : ""}
    `;
  }
}

// ─── rv-haunted-week ──────────────────────────────────────────────────────────
/**
 * 7 × 24 hour grid. Cells rattle when multiple events overlap (unless
 * prefers-reduced-motion). Pass data via the .weekData property.
 *
 * weekData: Array<{ day: 0–6, hour: 0–23, label: string, count: number }>
 */
export class RvHauntedWeek extends HTMLElement {
  #data: Array<{ day: number; hour: number; label: string; count: number }> = [];

  set weekData(v: typeof this.#data) { this.#data = v; if (this.isConnected) this.#render(); }

  constructor() { super(); this.attachShadow({ mode: "open" }); }
  connectedCallback() { this.#render(); }

  #render() {
    const root = this.shadowRoot!;
    const days = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
    const dataMap = new Map<string, { label: string; count: number }>();
    for (const c of this.#data) dataMap.set(`${c.day}-${c.hour}`, { label: c.label, count: c.count });

    applyStyles(root, `
      :host { display: block; overflow-x: auto; }
      table {
        border-collapse: collapse;
        font-size: 0.75rem;
        min-width: 360px;
        width: 100%;
        table-layout: fixed;
      }
      th.corner { width: 3.4rem; }
      th {
        padding: 0.25rem 0.5rem;
        color: var(--rv-muted);
        font-weight: 600;
        text-align: center;
        background: var(--rv-bg);
        position: sticky;
        top: 0;
      }
      .hour-label {
        padding: 0 0.4rem;
        color: var(--rv-muted);
        text-align: right;
        white-space: nowrap;
        font-size: 0.7rem;
      }
      td.cell {
        height: 1.5rem;
        border: 1px solid color-mix(in srgb, var(--rv-fg) 7%, transparent);
        background: var(--rv-bg2);
        cursor: default;
        position: relative;
      }
      td.cell[data-count="1"] { background: color-mix(in srgb, var(--rv-accent) 45%, transparent); }
      td.cell[data-count="2"] { background: color-mix(in srgb, var(--rv-amber) 75%, transparent); }
      td.cell[data-count="3"],
      td.cell[data-count="4"] { background: color-mix(in srgb, var(--rv-danger) 75%, transparent); }
      @media (prefers-reduced-motion: no-preference) {
        td.cell[data-rattle="1"] { animation: rattle 0.5s ease infinite; }
      }
      @keyframes rattle {
        0%,100% { transform: translateX(0); }
        25%      { transform: translateX(-1px); }
        75%      { transform: translateX(1px); }
      }
      td.cell:focus-visible { outline: 2px solid var(--rv-amber); }
      .text-table { margin-top: 1rem; }
      .text-table caption {
        text-align: left;
        font-weight: 600;
        color: var(--rv-muted);
        margin-bottom: 0.5rem;
        caption-side: top;
      }
      .text-table th, .text-table td {
        padding: 0.3rem 0.6rem;
        border: 1px solid var(--rv-border);
        font-size: 0.8rem;
      }
    `);

    // Build grid
    const hours = this.#data.map((c) => c.hour);
    const firstHour = Math.max(0, Math.min(8, ...hours));
    const lastHour  = Math.min(23, Math.max(18, ...hours));
    let headerRow = `<tr><th scope="col" class="hour-label corner"></th>`;
    for (const d of days) headerRow += `<th scope="col">${d}</th>`;
    headerRow += `</tr>`;

    let bodyRows = "";
    for (let h = firstHour; h <= lastHour; h++) {
      const hLabel = `${String(h).padStart(2,"0")}:00`;
      bodyRows += `<tr><th scope="row" class="hour-label">${hLabel}</th>`;
      for (let d = 0; d < 7; d++) {
        const cell = dataMap.get(`${d}-${h}`);
        const count = cell ? Math.min(cell.count, 4) : 0;
        const rattle = count >= 2 ? `data-rattle="1"` : "";
        const title  = cell ? `title="${esc(cell.label)}"` : "";
        const tab    = cell ? `tabindex="0"` : `tabindex="-1"`;
        bodyRows += `<td class="cell" data-count="${count}" ${rattle} ${title} ${tab} role="gridcell" aria-label="${esc(cell?.label ?? "")}"></td>`;
      }
      bodyRows += `</tr>`;
    }

    // Text table (accessibility twin)
    const occupied = [...dataMap.entries()].sort(([a],[b]) => a.localeCompare(b));
    let textTable = "";
    if (occupied.length > 0) {
      const rows = occupied.map(([k, v]) => {
        const [d, h2] = k.split("-").map(Number);
        return `<tr><td>${days[d]}</td><td>${String(h2).padStart(2,"0")}:00</td><td>${esc(v.label)}</td><td>${v.count}</td></tr>`;
      }).join("");
      textTable = `
        <table class="text-table" aria-label="Meeting schedule text table">
          <caption>Schedule</caption>
          <thead><tr><th>Day</th><th>Hour</th><th>Meeting</th><th>Count</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>`;
    }

    root.innerHTML = `
      <table role="grid" aria-label="Weekly meeting heatmap">
        <thead>${headerRow}</thead>
        <tbody>${bodyRows}</tbody>
      </table>
      ${textTable}
    `;
  }
}

// ─── rv-load-chart ────────────────────────────────────────────────────────────
/**
 * 8-week bar chart for meeting / charge load.
 * Pass data via .chartData: Array<{ week: string; value: number; label: string }>
 */
export class RvLoadChart extends HTMLElement {
  #data: Array<{ week: string; value: number; label: string }> = [];

  set chartData(v: typeof this.#data) { this.#data = v; if (this.isConnected) this.#render(); }

  constructor() { super(); this.attachShadow({ mode: "open" }); }
  connectedCallback() { this.#render(); }

  #render() {
    const root = this.shadowRoot!;
    const data = this.#data.slice(0, 8);
    const max  = Math.max(...data.map((d) => d.value), 1);

    applyStyles(root, `
      :host { display: block; }
      .chart {
        display: flex;
        align-items: flex-end;
        gap: 0.4rem;
        height: 120px;
        padding: 0 0.5rem;
        border-bottom: 1px solid var(--rv-border);
      }
      .bar-wrap {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        height: 100%;
        justify-content: flex-end;
      }
      .bar {
        width: 100%;
        background: var(--rv-accent);
        border-radius: 3px 3px 0 0;
        min-height: 2px;
        transition: height 0.3s;
      }
      .week-label {
        font-size: 0.65rem;
        color: var(--rv-muted);
        margin-top: 0.25rem;
        text-align: center;
      }
      .text-table { margin-top: 1rem; }
      .text-table caption {
        text-align: left;
        font-weight: 600;
        color: var(--rv-muted);
        margin-bottom: 0.5rem;
        caption-side: top;
      }
      .text-table th, .text-table td {
        padding: 0.3rem 0.6rem;
        border: 1px solid var(--rv-border);
        font-size: 0.8rem;
      }
    `);

    const bars = data.map((d) => {
      const pct = (d.value / max) * 100;
      return `
        <div class="bar-wrap">
          <div class="bar" role="img" aria-label="${esc(d.label)}: ${d.value}"
               data-pct="${pct.toFixed(2)}"></div>
          <span class="week-label">${esc(d.week)}</span>
        </div>`;
    }).join("");

    const textRows = data.map((d) =>
      `<tr><td>${esc(d.week)}</td><td>${esc(d.label)}</td><td>${d.value}</td></tr>`
    ).join("");

    root.innerHTML = `
      <div class="chart" role="img" aria-label="8-week load chart">${bars}</div>
      <table class="text-table" aria-label="Load chart data">
        <caption>Weekly load</caption>
        <thead><tr><th>Week</th><th>Label</th><th>Value</th></tr></thead>
        <tbody>${textRows}</tbody>
      </table>
    `;
    // Heights go through the CSSOM: a style="" attribute is an inline style,
    // which a page CSP without 'unsafe-inline' blocks (the bars stayed flat).
    root.querySelectorAll<HTMLElement>(".bar").forEach((bar) => {
      bar.style.height = `${bar.dataset.pct ?? 0}%`;
    });
  }
}

// ─── rv-lay-to-rest ───────────────────────────────────────────────────────────
/**
 * Action dialog / card.
 * Attributes: name, next-date, typical-amount, series-key
 * Emits rv-confirmed-lay { key }, rv-keep { key }, rv-ics-download { icsText }
 */
export class RvLayToRest extends HTMLElement {
  static observedAttributes = ["name","next-date","typical-amount","series-key",
    "heading","next-label","amount-unit","legend","steps","confirm-label","keep-label",
    "remind-date","remind-summary"];

  constructor() { super(); this.attachShadow({ mode: "open" }); }
  connectedCallback() { this.#render(); }
  attributeChangedCallback() { if (this.isConnected) this.#render(); }

  #render() {
    const root   = this.shadowRoot!;
    const name   = this.getAttribute("name")            ?? "this subscription";
    const next   = this.getAttribute("next-date")       ?? "";
    const amount = this.getAttribute("typical-amount")  ?? "";
    const key    = this.getAttribute("series-key")      ?? name;
    // Wording defaults are for subscriptions; steps="a|b|c" replaces the checklist,
    // and an empty confirm-label or keep-label hides that button.
    const heading   = this.getAttribute("heading")     ?? "Lay to rest";
    const nextLabel = this.getAttribute("next-label")  ?? "Next charge";
    const unit      = this.getAttribute("amount-unit") ?? "$";
    const legend    = this.getAttribute("legend")      ?? "Cancellation checklist";
    const stepsAttr = this.getAttribute("steps");
    const confirmLabel = this.getAttribute("confirm-label") ?? "Mark laid to rest";
    const keepLabel    = this.getAttribute("keep-label")    ?? "Still alive — keep it";
    const steps = stepsAttr ? stepsAttr.split("|").map((t) => esc(t.trim())) : [
      "Find your account in the app or website",
      "Navigate to subscriptions or billing",
      `Select <em>${esc(name)}</em> and request cancellation`,
      "Save the confirmation email or screenshot",
      "Check next statement to confirm no charge",
    ];
    const remindDate    = this.getAttribute("remind-date") || next;
    const remindSummary = this.getAttribute("remind-summary") ?? `Check: ${name} cancelled?`;
    const amountText = !amount ? "" : unit === "$" ? ` · $${esc(amount)}` : ` · ${esc(amount)} ${esc(unit)}`;

    const nextDisplay = next ? fmtDay(next, "long") : "unknown";

    applyStyles(root, `
      :host {
        display: block;
        background: var(--rv-bg2);
        border: 1px solid var(--rv-border);
        border-radius: var(--rv-radius);
        box-shadow: var(--rv-shadow);
        padding: 1.5rem;
        max-width: 480px;
      }
      h3 { margin: 0 0 0.25rem; font-size: 1.1rem; color: var(--rv-fg); }
      .sub { color: var(--rv-muted); font-size: 0.85rem; margin-bottom: 1.25rem; }
      fieldset {
        border: 1px solid var(--rv-border);
        border-radius: var(--rv-radius);
        padding: 1rem;
        margin-bottom: 1.25rem;
      }
      legend { color: var(--rv-muted); font-size: 0.85rem; padding: 0 0.4rem; }
      ol { margin: 0; padding-left: 1.4rem; }
      li { margin-bottom: 0.5rem; font-size: 0.9rem; color: var(--rv-fg); }
      label { display: flex; align-items: flex-start; gap: 0.5rem; cursor: pointer; }
      label input[type=checkbox] { margin-top: 0.15rem; accent-color: var(--rv-accent); }
      .actions { display: flex; flex-direction: column; gap: 0.75rem; }
      button {
        display: block;
        width: 100%;
        padding: 0.65rem 1rem;
        border-radius: var(--rv-radius);
        border: none;
        font-size: 0.95rem;
        cursor: pointer;
        font-weight: 600;
        transition: opacity 0.15s;
      }
      button:hover { opacity: 0.85; }
      button:focus-visible { outline: 3px solid var(--rv-amber); outline-offset: 2px; }
      .btn-confirm  { background: var(--rv-danger);  color: #fff; }
      .btn-ics      { background: var(--rv-accent);  color: var(--rv-on-accent); }
      .btn-keep     { background: transparent; border: 1px solid var(--rv-accent); color: var(--rv-accent); }
    `);

    root.innerHTML = `
      <h3>${esc(heading)}: ${esc(name)}</h3>
      <p class="sub">${esc(nextLabel)}: ${esc(nextDisplay)}${amountText}</p>
      <fieldset>
        <legend>${esc(legend)}</legend>
        <ol>
          ${steps.map((t) => `<li><label><input type="checkbox"><span>${t}</span></label></li>`).join("")}
        </ol>
      </fieldset>
      <div class="actions">
        <button class="btn-ics" id="ics-btn">Download reminder .ics</button>
        ${confirmLabel ? `<button class="btn-confirm" id="confirm-btn">${esc(confirmLabel)}</button>` : ""}
        ${keepLabel ? `<button class="btn-keep" id="keep-btn">${esc(keepLabel)}</button>` : ""}
      </div>
    `;

    root.getElementById("confirm-btn")?.addEventListener("click", () => {
      this.dispatchEvent(new CustomEvent("rv-confirmed-lay", {
        bubbles: true, composed: true, detail: { key },
      }));
    });
    root.getElementById("keep-btn")?.addEventListener("click", () => {
      this.dispatchEvent(new CustomEvent("rv-keep", {
        bubbles: true, composed: true, detail: { key },
      }));
    });
    root.getElementById("ics-btn")?.addEventListener("click", () => {
      const icsText = buildReminderIcs(remindSummary, remindDate || new Date().toISOString().slice(0, 10));
      this.dispatchEvent(new CustomEvent("rv-ics-download", {
        bubbles: true, composed: true, detail: { key, icsText },
      }));
      // Also trigger download directly
      const blob = new Blob([icsText], { type: "text/calendar" });
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement("a");
      a.href = url; a.download = `${key.replace(/\s+/g,"-")}-reminder.ics`; a.click();
      URL.revokeObjectURL(url);
    });
  }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function esc(s: string): string {
  return String(s)
    .replace(/&/g,"&amp;")
    .replace(/</g,"&lt;")
    .replace(/>/g,"&gt;")
    .replace(/"/g,"&quot;");
}

function buildReminderIcs(summary: string, date: string): string {
  const stamp = new Date().toISOString().replace(/[-:]/g,"").slice(0,15) + "Z";
  const dtval = date.replace(/-/g,"");
  const text  = summary.replace(/([\\,;])/g, "\\$1");   // RFC 5545 TEXT escaping
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//REVENANT//EN",
    "BEGIN:VEVENT",
    `UID:revenant-${stamp}@revenant`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${dtval}`,
    `SUMMARY:${text}`,
    "BEGIN:VALARM",
    "TRIGGER:-P1D",
    "ACTION:DISPLAY",
    `DESCRIPTION:${text}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

// ─── Registration ─────────────────────────────────────────────────────────────
export function defineRevenantElements() {
  if (!customElements.get("rv-grave")) adoptThemeDefaults();
  if (!customElements.get("rv-dropzone"))      customElements.define("rv-dropzone",      RvDropzone);
  if (!customElements.get("rv-crypt"))         customElements.define("rv-crypt",         RvCrypt);
  if (!customElements.get("rv-grave"))         customElements.define("rv-grave",         RvGrave);
  if (!customElements.get("rv-rising"))        customElements.define("rv-rising",        RvRising);
  if (!customElements.get("rv-haunted-week"))  customElements.define("rv-haunted-week",  RvHauntedWeek);
  if (!customElements.get("rv-load-chart"))    customElements.define("rv-load-chart",    RvLoadChart);
  if (!customElements.get("rv-lay-to-rest"))   customElements.define("rv-lay-to-rest",   RvLayToRest);
}
