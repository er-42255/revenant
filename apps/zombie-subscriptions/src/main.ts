import {
  defineRevenantElements, parseCsv, parseDate, parseAmount, dateOrderHint,
  detectAll, groupBy, addDays, genSampleCsv, writeReminderIcs,
  type Occurrence, type Series,
} from "@revenant/skeleton";
import { normalize } from "./normalize";
import { rules, type Finding } from "./rules";

defineRevenantElements();

const main = document.querySelector("main")!;
const esc = (s: string) => String(s)
  .replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const fmtDate = (d: string) =>
  new Intl.DateTimeFormat("en-US",{year:"numeric",month:"short",day:"numeric"})
    .format(new Date(d+"T00:00:00"));

interface State {
  occurrences: Occurrence[]; series: Series[];
  kept: Set<string>; laid: Set<string>;
  usedCount: number; creditCount: number; skipCount: number; isSample: boolean;
}
const state: State = {
  occurrences: [], series: [], kept: new Set(), laid: new Set(),
  usedCount: 0, creditCount: 0, skipCount: 0, isSample: false,
};

function showDropzone() {
  main.innerHTML = `
    <section class="drop-section">
      <header class="app-header">
        <h1 class="app-title">Zombie Subscriptions</h1>
        <p class="app-lead">Drop a bank statement CSV and see every subscription as a grave.</p>
      </header>
      <rv-dropzone id="dz">Drop CSV here, or press Enter to browse</rv-dropzone>
      <p class="sample-hint">No statement handy?
        <button id="sample-btn" class="btn-ghost">Try the sample</button></p>
      <p class="privacy-note">Files never leave your device.
        CSP <code>connect-src 'none'</code> blocks all network.</p>
    </section>`;
  main.querySelector("rv-dropzone")?.addEventListener("rv-file", (e: Event) => {
    const {name,text} = (e as CustomEvent<{name:string;text:string}>).detail;
    handleFile(name, text, false);
  });
  main.querySelector("#sample-btn")?.addEventListener("click", () =>
    handleFile("sample-bank.csv", genSampleCsv(), true));
}

function showMapping(csvRows: Record<string,string>[]) {
  const headers = Object.keys(csvRows[0]);
  const opts = headers.map(h => `<option value="${esc(h)}">${esc(h)}</option>`).join("");
  const likely = (p: RegExp) => headers.find(h => p.test(h.toLowerCase()))??headers[0];
  const hintVals = headers.flatMap(h => csvRows.slice(0,20).map(r => r[h])).filter(Boolean);
  const hint = dateOrderHint(hintVals);
  main.innerHTML = `
    <section class="map-section">
      <h2 class="section-title">Map columns</h2>
      <form id="map-form" class="map-form" novalidate>
        <label class="field-label">Date<select id="dc" class="field-select">${opts}</select></label>
        <label class="field-label">Description
          <select id="xc" class="field-select">${opts}</select></label>
        <label class="field-label">Amount
          <select id="ac" class="field-select">${opts}</select></label>
        <label class="field-label">Debit sign
          <select id="sg" class="field-select">
            <option value="neg">Debits are negative (−150.00)</option>
            <option value="pos">Debits are positive (150.00)</option>
          </select></label>
        ${hint!=="unknown"
          ? `<p class="hint-note">Date format hint: <strong>${hint}</strong></p>` : ""}
        <button type="submit" class="btn-primary">Find zombies</button>
      </form></section>`;
  (main.querySelector("#dc") as HTMLSelectElement).value = likely(/date/);
  (main.querySelector("#xc") as HTMLSelectElement).value = likely(/desc|merchant|payee|name/);
  (main.querySelector("#ac") as HTMLSelectElement).value = likely(/amount|amt|sum|debit|credit/);
  main.querySelector("#map-form")?.addEventListener("submit", e => {
    e.preventDefault();
    mapData(csvRows,
      (main.querySelector("#dc") as HTMLSelectElement).value,
      (main.querySelector("#xc") as HTMLSelectElement).value,
      (main.querySelector("#ac") as HTMLSelectElement).value,
      (main.querySelector("#sg") as HTMLSelectElement).value);
  });
}

function mapData(rows: Record<string,string>[], dc: string, xc: string, ac: string, sign: string) {
  let used=0, credits=0, skipped=0;
  const occs: Occurrence[] = [];
  for (const row of rows) {
    const dateStr=row[dc]?.trim(), desc=row[xc]?.trim(), amtStr=row[ac]?.trim();
    if (!dateStr||!desc||!amtStr) { skipped++; continue; }
    const date=parseDate(dateStr); if (!date) { skipped++; continue; }
    const rawAmt=parseAmount(amtStr);
    if (sign==="neg" ? rawAmt>=0 : rawAmt<=0) { credits++; continue; }
    const key=normalize(desc); if (!key) { skipped++; continue; }
    occs.push({label:desc, key, date, amount:Math.abs(rawAmt), unit:"money", source:desc});
    used++;
  }
  state.occurrences=occs; state.usedCount=used; state.creditCount=credits; state.skipCount=skipped;
  state.series = detectAll(groupBy(occs), normalize).series;
  if (state.isSample) state.kept.add("RENT PAYMENT");
  showCrypt();
}

function showCrypt() {
  const findingsMap: Record<string,Finding[]> = {};
  for (const s of state.series) findingsMap[s.key] = rules(s, state.series);

  const visible = state.series.filter(s => !state.laid.has(s.key)).sort((a,b) => {
    const ak=state.kept.has(a.key)?1:0, bk=state.kept.has(b.key)?1:0;
    if (ak!==bk) return ak-bk;
    const as2=a.stability>=0.8?1:0, bs2=b.stability>=0.8?1:0;
    if (as2!==bs2) return bs2-as2;
    return b.annualToll-a.annualToll;
  });

  const activeToll = visible.filter(s => !state.kept.has(s.key))
    .reduce((sum,s) => sum+s.annualToll, 0);
  const laid = state.series.filter(s => state.laid.has(s.key));
  const laidToll = laid.reduce((sum,s) => sum+s.annualToll, 0);

  let earliestDate="", latestDate="";
  for (const o of state.occurrences) {
    if (!earliestDate||o.date<earliestDate) earliestDate=o.date;
    if (!latestDate||o.date>latestDate) latestDate=o.date;
  }
  const [fy,fm]=earliestDate.split("-").map(Number);
  const [ty,tm]=latestDate.split("-").map(Number);
  const monthsSpan = earliestDate && latestDate
    ? Math.max(1,(ty-fy)*12+(tm-fm)+1) : 0;

  const gravesHtml = visible.map(s => {
    const sf=findingsMap[s.key]??[];
    const chips=sf.map(f=>`<span class="finding-chip">${esc(f.message)}</span>`).join("");
    const kc=state.kept.has(s.key)?" grave-kept":"";
    const fRow = chips ? `<div class="findings-row">${chips}</div>` : "";
    return `<div class="grave-item"><rv-grave id="${esc(s.key)}" name="${esc(s.label)}"
      cadence="${esc(s.cadence)}" next="${esc(s.nextDate)}" toll="${s.annualToll.toFixed(2)}"
      toll-unit="$" stability="${s.stability.toFixed(3)}" explain="${esc(s.explain)}"
      class="grave-card${kc}"></rv-grave>${fRow}</div>`;
  }).join("");

  const today = new Date().toISOString().slice(0,10);
  const rChips = visible.filter(s => !state.kept.has(s.key)&&s.nextDate>today).slice(0,4)
    .map(s=>`<rv-rising date="${esc(s.nextDate)}" label="${esc(s.label)}"></rv-rising>`).join("");

  main.innerHTML = `
    <header class="crypt-header">
      <div class="crypt-title-row">
        <h1 class="app-title">Zombie Subscriptions</h1>
        <button id="back-btn" class="btn-ghost">← Load another file</button>
      </div>
      <div class="crypt-stats">
        <span class="stat-pill stat-graves">
          ${visible.length} grave${visible.length!==1?"s":""} rising</span>
        <span class="stat-pill stat-toll">$${activeToll.toFixed(2)}/yr</span>
        <span class="stat-pill stat-span">${monthsSpan} month${monthsSpan!==1?"s":""} of data</span>
      </div>
      ${rChips?`<div class="rising-chips">${rChips}</div>`:""}
      <p class="row-counts">Rows: ${state.usedCount} used · ${state.creditCount} credits ·
        ${state.skipCount} unparseable</p>
      <p class="cr-cite">C&amp;R Research 2022: consumers underestimate subscription spending
        by 155% ($86 estimated vs $219 actual).
        <a href="https://www.crresearch.com/blog/subscription-service-statistics-and-costs/"
          target="_blank" rel="noopener">Source</a></p>
    </header>
    <rv-crypt id="crypt">${gravesHtml}</rv-crypt>
    ${laid.length>0?`<section class="laid-section">
      <h3 class="laid-title">⚰ Laid to rest — $${laidToll.toFixed(2)}/yr freed</h3>
      <ul class="laid-list">${laid.map(s=>`<li>${esc(s.label)}</li>`).join("")}</ul>
    </section>`:""}`;

  main.addEventListener("rv-lay-to-rest", (e: Event) => {
    const key=(e as CustomEvent<{key:string}>).detail.key;
    const series=state.series.find(s=>s.key===key);
    if (series) showLayToRest(series);
  }, {once:false});
  main.addEventListener("rv-keep", (e: Event) => {
    const key=(e as CustomEvent<{key:string}>).detail.key;
    if (state.kept.has(key)) state.kept.delete(key); else state.kept.add(key);
    showCrypt();
  });
  main.querySelector("#back-btn")?.addEventListener("click", () => {
    Object.assign(state, {
      occurrences:[], series:[], usedCount:0, creditCount:0, skipCount:0, isSample:false,
    });
    state.kept.clear(); state.laid.clear();
    showDropzone();
  });
}

function showLayToRest(series: Series) {
  const remind = addDays(series.nextDate, -3);
  main.innerHTML = `
    <section class="ltr-section">
      <button id="ltr-back" class="btn-ghost">← Back to graveyard</button>
      <rv-lay-to-rest name="${esc(series.label)}" next-date="${esc(series.nextDate)}"
        typical-amount="${series.typicalAmount.toFixed(2)}" series-key="${esc(series.key)}">
      </rv-lay-to-rest>
      <p class="reminder-note">Reminder set for <strong>${esc(fmtDate(remind))}</strong>
        — 3 days before the next charge.</p>
    </section>`;
  main.querySelector("#ltr-back")?.addEventListener("click", () => showCrypt());
  main.addEventListener("rv-confirmed-lay", (e: Event) => {
    const key=(e as CustomEvent<{key:string}>).detail.key;
    state.laid.add(key); state.kept.delete(key); showCrypt();
  }, {once:true});
  main.addEventListener("rv-ics-download", (e: Event) => {
    const {key,icsText}=(e as CustomEvent<{key:string;icsText:string}>).detail; void icsText;
    const ics = writeReminderIcs({
      summary:`Verify ${series.label} cancelled`, date:remind, alarmOffset:0,
    });
    const a=document.createElement("a");
    a.href=URL.createObjectURL(new Blob([ics],{type:"text/calendar"}));
    a.download=`${key.replace(/\s+/g,"-")}-reminder.ics`; a.click();
  }, {once:true});
  main.addEventListener("rv-keep", (e: Event) => {
    state.kept.add((e as CustomEvent<{key:string}>).detail.key); showCrypt();
  }, {once:true});
}

function handleFile(name: string, text: string, isSample: boolean) {
  void name;
  const cleaned = text.split("\n").filter(l => !l.trimStart().startsWith("#")).join("\n");
  try {
    const rows=parseCsv(cleaned);
    if (!rows.length) { showError("No data found in file — is it a valid CSV?"); return; }
    state.isSample=isSample;
    if (isSample) mapData(rows,"Date","Description","Amount","pos");
    else showMapping(rows);
  } catch (err) { showError("Could not parse CSV: "+String(err)); }
}

function showError(msg: string) {
  main.innerHTML = `<section class="error-section">
    <p class="error-msg">${esc(msg)}</p>
    <button id="eb" class="btn-ghost">← Try again</button></section>`;
  main.querySelector("#eb")?.addEventListener("click", () => showDropzone());
}

showDropzone();
