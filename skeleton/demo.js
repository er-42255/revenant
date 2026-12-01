// Demo page setup — populate rv-haunted-week and rv-load-chart with sample data,
// and wire up event logging for rv-dropzone, rv-grave, and rv-lay-to-rest.

customElements.whenDefined("rv-haunted-week").then(() => {
  const week = document.getElementById("week-grid");
  if (!week) return;
  week.weekData = [
    { day: 1, hour:  9, label: "Specter Sync",        count: 1 },
    { day: 1, hour: 10, label: "Wraith Weekly",        count: 1 },
    { day: 1, hour: 14, label: "Phantom Planning",     count: 1 },
    { day: 2, hour: 10, label: "Wraith Weekly",        count: 1 },
    { day: 2, hour: 11, label: "Design Séance",        count: 1 },
    { day: 2, hour: 16, label: "Monthly All-Haunts",   count: 1 },
    { day: 3, hour:  9, label: "Specter Sync",         count: 1 },
    { day: 3, hour: 13, label: "Poltergeist Review",   count: 2 },
    { day: 3, hour: 14, label: "Poltergeist Review",   count: 2 },
    { day: 4, hour:  9, label: "Specter Sync",         count: 1 },
    { day: 4, hour: 11, label: "1:1 with Ghost",       count: 1 },
    { day: 4, hour: 14, label: "Architecture Séance",  count: 1 },
    { day: 5, hour:  9, label: "Specter Sync",         count: 1 },
    { day: 5, hour: 15, label: "Ghoul Standup",        count: 1 },
    { day: 0, hour: 20, label: "Weekend Wraith",       count: 1 },
  ];
});

customElements.whenDefined("rv-load-chart").then(() => {
  const chart = document.getElementById("load-chart");
  if (!chart) return;
  chart.chartData = [
    { week: "Nov 3",  value: 4.0, label: "4.0 hrs" },
    { week: "Nov 10", value: 7.5, label: "7.5 hrs" },
    { week: "Nov 17", value: 5.0, label: "5.0 hrs" },
    { week: "Nov 24", value: 9.5, label: "9.5 hrs" },
    { week: "Dec 1",  value: 6.0, label: "6.0 hrs" },
    { week: "Dec 8",  value: 8.0, label: "8.0 hrs" },
    { week: "Dec 15", value: 3.5, label: "3.5 hrs" },
    { week: "Dec 22", value: 11.0, label: "11.0 hrs" },
  ];
});

// Event logging
document.addEventListener("DOMContentLoaded", () => {
  const dzLog    = document.getElementById("dz-log");
  const graveLog = document.getElementById("grave-log");
  const layLog   = document.getElementById("lay-log");

  const dz = document.getElementById("demo-dz");
  if (dz && dzLog) {
    dz.addEventListener("rv-file", (e) => {
      dzLog.textContent = `rv-file: "${e.detail.name}" (${e.detail.text.length} bytes)`;
    });
  }

  document.querySelectorAll("rv-grave").forEach((el) => {
    if (graveLog) {
      el.addEventListener("rv-lay-to-rest", (e) => {
        graveLog.textContent = `rv-lay-to-rest: key="${e.detail.key}"`;
      });
      el.addEventListener("rv-keep", (e) => {
        graveLog.textContent = `rv-keep: key="${e.detail.key}"`;
      });
    }
  });

  const ltr = document.querySelector("rv-lay-to-rest");
  if (ltr && layLog) {
    ltr.addEventListener("rv-confirmed-lay", (e) => {
      layLog.textContent = `rv-confirmed-lay: key="${e.detail.key}"`;
    });
    ltr.addEventListener("rv-keep", (e) => {
      layLog.textContent = `rv-keep: key="${e.detail.key}"`;
    });
  }
});
