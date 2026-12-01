function genSampleIcs(): string {
  const p2 = (n: number) => String(n).padStart(2, "0");
  const fmtL = (y: number, m: number, d: number, h: number, mi: number) =>
    `${y}${p2(m)}${p2(d)}T${p2(h)}${p2(mi)}00`;
  const now = new Date();
  const [ty, tm, td] = [now.getFullYear(), now.getMonth() + 1, now.getDate()];
  function pastWd(daysAgo: number, dow: number): [number, number, number] {
    const b = new Date(ty, tm - 1, td - daysAgo);
    b.setDate(b.getDate() - (b.getDay() - dow + 7) % 7);
    return [b.getFullYear(), b.getMonth() + 1, b.getDate()];
  }
  function ev(
    summary: string, [y,m,d]: [number,number,number],
    h0: number, mi0: number, h1: number, mi1: number, rrule?: string,
  ): string {
    const lines = [
      "BEGIN:VEVENT", `SUMMARY:${summary}`,
      `DTSTART:${fmtL(y,m,d,h0,mi0)}`, `DTEND:${fmtL(y,m,d,h1,mi1)}`,
    ];
    if (rrule) lines.push(`RRULE:${rrule}`);
    lines.push("END:VEVENT");
    return lines.join("\n");
  }
  const refM4 = tm - 4 <= 0 ? tm + 8 : tm - 4;
  const refY4 = tm - 4 <= 0 ? ty - 1 : ty;
  const ref = new Date(refY4, refM4 - 1, 1);
  const firstTue = new Date(refY4, refM4 - 1, 1 + (2 - ref.getDay() + 7) % 7);
  const [fy, fm, fd] = [firstTue.getFullYear(), firstTue.getMonth() + 1, firstTue.getDate()];
  const events = [
    ev("Daily Stand-up",    pastWd(335, 1), 9,30, 9,45, "FREQ=WEEKLY;BYDAY=MO"),
    ev("Standup Tuesday",   pastWd(305, 2), 9,30, 9,45, "FREQ=WEEKLY;BYDAY=TU"),
    ev("Standup Wednesday", pastWd(305, 3), 9,30, 9,45, "FREQ=WEEKLY;BYDAY=WE"),
    ev("Standup Thursday",  pastWd(305, 4), 9,30, 9,45, "FREQ=WEEKLY;BYDAY=TH"),
    ev("Standup Friday",    pastWd(305, 5), 9,30, 9,45, "FREQ=WEEKLY;BYDAY=FR"),
    ev("Weekly Sync",       pastWd(305, 1), 10,0, 11,0, "FREQ=WEEKLY;BYDAY=MO"),
    ev("Design Review",     pastWd(245, 2), 11,0, 12,0, "FREQ=WEEKLY;BYDAY=TU"),
    ev("1:1 Check-in",      pastWd(245, 4), 11,0, 11,30,"FREQ=WEEKLY;BYDAY=TH"),
    ev("Sprint Planning",   pastWd(210, 1), 14,0, 15,30,"FREQ=WEEKLY;BYDAY=MO;INTERVAL=2"),
    ev("Architecture Review",pastWd(182, 4),14,0, 15,0, "FREQ=WEEKLY;BYDAY=TH;INTERVAL=2"),
    ev("Team Retro",        pastWd(154, 5), 15,0, 16,0, "FREQ=WEEKLY;BYDAY=FR;INTERVAL=2"),
    ev("Monthly All-Hands", [fy,fm,fd],     16,0, 17,0, "FREQ=MONTHLY;BYDAY=1TU"),
    ev("Quarterly Review",  pastWd(90, 3),  13,0, 15,0, "FREQ=MONTHLY;INTERVAL=3"),
    ev("Project Deep-dive", pastWd(182, 3), 13,0, 14,0, "FREQ=WEEKLY;BYDAY=WE"),
    ev("Legacy Checkpoint", pastWd(365, 3), 13,0, 13,30,"FREQ=WEEKLY;BYDAY=WE"),
  ];
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Revenant//EN", "CALSCALE:GREGORIAN",
    ...events, "END:VCALENDAR",
  ].join("\n");
}

export const SAMPLE_ICS = genSampleIcs();
