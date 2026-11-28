import {
  defineRevenantElements,
  parseIcs,
  expandEvent,
  detectAll,
  groupBy,
  type Occurrence,
  type Series,
} from "@revenant/skeleton";

defineRevenantElements();

function app(): HTMLElement {
  return document.getElementById("app") ?? document.body;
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
  const today = new Date().toISOString().slice(0, 10);
  const horizon = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
    .toISOString().slice(0, 10);

  const occurrences: Occurrence[] = [];
  for (const ev of events) {
    if (!ev.rrule) {
      if (ev.dtstart) {
        occurrences.push({
          key: ev.summary,
          label: ev.summary,
          date: ev.dtstart.slice(0, 10),
          amount: 1,
          unit: "time",
          source: ev.summary,
        });
      }
      continue;
    }
    const instances = expandEvent(ev, today, horizon);
    for (const date of instances) {
      occurrences.push({
        key: ev.summary,
        label: ev.summary,
        date,
        amount: 1,
        unit: "time",
        source: ev.summary,
      });
    }
  }

  const groups = groupBy(occurrences);
  const { series } = detectAll(groups);
  renderCrypt(series);
}

function renderCrypt(series: Series[]) {
  if (series.length === 0) {
    app().innerHTML = `<p>No recurring meetings found.</p>
      <button id="back">Back</button>`;
    document.getElementById("back")?.addEventListener("click", showDropzone);
    return;
  }

  const html = series.map((s) => {
    const name = s.label.replace(/"/g, "&quot;");
    const expl = s.explain.replace(/"/g, "&quot;");
    return `<rv-grave name="${name}" cadence="${s.cadence}"
      next="${s.nextDate}" toll="${s.annualToll.toFixed(0)}" toll-unit="hrs/yr"
      stability="${s.stability.toFixed(2)}" explain="${expl}"></rv-grave>`;
  }).join("\n    ");

  app().innerHTML = `<rv-crypt>${html}</rv-crypt>`;
}

const SAMPLE_ICS = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Revenant//EN
BEGIN:VEVENT
SUMMARY:Specter Sync
DTSTART:20260901T090000Z
RRULE:FREQ=WEEKLY;BYDAY=MO
END:VEVENT
BEGIN:VEVENT
SUMMARY:Wraith Weekly
DTSTART:20260902T100000Z
RRULE:FREQ=WEEKLY;BYDAY=TU
END:VEVENT
BEGIN:VEVENT
SUMMARY:Phantom Planning
DTSTART:20260901T140000Z
RRULE:FREQ=MONTHLY;BYDAY=1MO
END:VEVENT
END:VCALENDAR`;

showDropzone();
