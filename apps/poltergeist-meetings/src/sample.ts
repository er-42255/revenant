function genSampleIcs(): string {
  const p2 = (n: number) => String(n).padStart(2, "0");
  const fmt = (d: Date) => {
    const y = d.getUTCFullYear();
    const m = p2(d.getUTCMonth() + 1);
    const dy = p2(d.getUTCDate());
    const h = p2(d.getUTCHours());
    const mi = p2(d.getUTCMinutes());
    const s = p2(d.getUTCSeconds());
    return `${y}${m}${dy}T${h}${mi}${s}Z`;
  };
  const ad = (d: Date, n: number) => (d.setUTCDate(d.getUTCDate() + n), d);
  const am = (d: Date, n: number) => (d.setUTCMonth(d.getUTCMonth() + n), d);
  const nwd = (d: Date, dow: number) => {
    const curr = d.getUTCDay();
    const diff = (dow - curr + 7) % 7 || 7;
    return ad(new Date(d), diff);
  };

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const ev = [
    ["Weekly Sync", fmt(nwd(am(new Date(today), -11), 1)), "FREQ=WEEKLY;BYDAY=MO"],
    [
      "Sprint Planning",
      fmt(nwd(am(new Date(today), -7), 1)),
      "FREQ=WEEKLY;BYDAY=MO;INTERVAL=2",
    ],
    [
      "Monthly All-Hands",
      fmt(nwd(am(new Date(today), -4), 2)),
      "FREQ=MONTHLY;BYDAY=1TU",
    ],
    [
      "Quarterly Review",
      fmt(am(new Date(today), -6)),
      "FREQ=MONTHLY;INTERVAL=3",
    ],
    [
      "Daily Stand-up",
      fmt(new Date(nwd(am(new Date(today), -3), 1).getTime() + 15 * 3600000)),
      "FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR",
    ],
    ["Project Kickoff", fmt(am(new Date(today), -2)), "FREQ=MONTHLY"],
  ];

  let ics =
    "BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//Revenant//EN\nCALSCALE:GREGORIAN\n";

  for (const [name, start, rrule] of ev) {
    const end = fmt(ad(new Date(start.slice(0, 8)), 1));
    ics +=
      `BEGIN:VEVENT\nSUMMARY:${name}\nDTSTART:${start}\nDTEND:${end}\n` +
      `RRULE:${rrule}\nEND:VEVENT\n`;
  }

  const os = nwd(am(new Date(today), -8), 1);
  for (let i = 0; i < 4; i++) {
    const d = ad(new Date(os), i * 7);
    if (d >= today) {
      const dEnd = fmt(ad(new Date(d), 0.02));
      ics +=
        `BEGIN:VEVENT\nSUMMARY:1:1 Check-in with Manager\n` +
        `DTSTART:${fmt(d)}\nDTEND:${dEnd}\nEND:VEVENT\n`;
    }
  }

  const rf = new Date(am(new Date(today), -5));
  const dow = rf.getUTCDay();
  rf.setUTCDate(rf.getUTCDate() + ((5 - dow + 7) % 7 || 7));
  const rfEnd = fmt(ad(new Date(rf), 1.5));
  ics +=
    `BEGIN:VEVENT\nSUMMARY:Team Retro\nDTSTART:${fmt(rf)}\nDTEND:${rfEnd}\n` +
    `RRULE:FREQ=WEEKLY;BYDAY=FR;INTERVAL=2\nEND:VEVENT\n`;

  const oEnd = fmt(ad(new Date(today), -59));
  ics +=
    `BEGIN:VEVENT\nSUMMARY:Old Event\nDTSTART:${fmt(ad(new Date(today), -60))}\n` +
    `DTEND:${oEnd}\nSTATUS:CANCELLED\nEND:VEVENT\n`;

  return ics + "END:VCALENDAR";
}

export const SAMPLE_ICS = genSampleIcs();
