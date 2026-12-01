/**
 * Sample ICS for Poltergeist Meetings.
 * Uses floating local times (no Z suffix) so the grid places each meeting
 * at its real local start hour.  Every event has a valid DTEND.
 *
 * Series in the sample:
 *   Mon 09:30–09:45  Daily Stand-up          weekly
 *   Mon 10:00–11:00  Weekly Sync             weekly
 *   Mon 14:00–15:30  Sprint Planning         biweekly
 *   Tue 09:30–09:45  Daily Stand-up Tue      weekly  (separate series for Tue)
 *   Tue 11:00–12:00  Design Review           weekly
 *   Wed 09:30–09:45  Daily Stand-up Wed      weekly
 *   Wed 13:00–14:00  Project Deep-dive       weekly   ) overlaps with Legacy
 *   Wed 13:00–13:30  Legacy Checkpoint       weekly   ) Checkpoint — both rattle
 *   Thu 09:30–09:45  Daily Stand-up Thu      weekly
 *   Thu 11:00–11:30  1:1 Check-in            weekly
 *   Fri 09:30–09:45  Daily Stand-up Fri      weekly
 *   Fri 15:00–16:00  Team Retro              biweekly
 *   1st Tue 16:00–17:00  Monthly All-Hands   monthly
 *   Quarterly Review 13:00–15:00             quarterly
 *   Old Status Call  weekly started >180d ago, no UNTIL (orphaned)
 */
function genSampleIcs(): string {
  const p2 = (n: number) => String(n).padStart(2, "0");

  /** Format a local datetime as ICS YYYYMMDDTHHMMSS (no Z). */
  function fmtLocal(y: number, m: number, d: number, h: number, mi: number): string {
    return `${y}${p2(m)}${p2(d)}T${p2(h)}${p2(mi)}00`;
  }

  const now = new Date();
  const todayY = now.getFullYear();
  const todayM = now.getMonth() + 1;
  const todayD = now.getDate();

  /**
   * Return YYYY, M (1-based), D for the most-recent past occurrence of `dow`
   * (0=Sun…6=Sat) on or before `daysAgo` days ago.
   */
  function pastWeekday(daysAgo: number, dow: number): [number, number, number] {
    const base = new Date(todayY, todayM - 1, todayD - daysAgo);
    const delta = (base.getDay() - dow + 7) % 7;
    base.setDate(base.getDate() - delta);
    return [base.getFullYear(), base.getMonth() + 1, base.getDate()];
  }

  /** Build a VEVENT block.  startStr and endStr are YYYYMMDDTHHMMSS (floating). */
  function vevent(
    summary: string,
    startStr: string,
    endStr: string,
    rrule?: string,
  ): string {
    const lines = [
      "BEGIN:VEVENT",
      `SUMMARY:${summary}`,
      `DTSTART:${startStr}`,
      `DTEND:${endStr}`,
    ];
    if (rrule) lines.push(`RRULE:${rrule}`);
    lines.push("END:VEVENT");
    return lines.join("\n");
  }

  const events: string[] = [];

  // Mon 09:30–09:45  Daily Stand-up (weekly, ~11 months ago)
  {
    const [y, m, d] = pastWeekday(335, 1);
    events.push(vevent(
      "Daily Stand-up",
      fmtLocal(y, m, d, 9, 30),
      fmtLocal(y, m, d, 9, 45),
      "FREQ=WEEKLY;BYDAY=MO",
    ));
  }

  // Tue 09:30–09:45  Standup Tuesday (weekly, ~10 months ago)
  {
    const [y, m, d] = pastWeekday(305, 2);
    events.push(vevent(
      "Standup Tuesday",
      fmtLocal(y, m, d, 9, 30),
      fmtLocal(y, m, d, 9, 45),
      "FREQ=WEEKLY;BYDAY=TU",
    ));
  }

  // Wed 09:30–09:45  Standup Wednesday (weekly, ~10 months ago)
  {
    const [y, m, d] = pastWeekday(305, 3);
    events.push(vevent(
      "Standup Wednesday",
      fmtLocal(y, m, d, 9, 30),
      fmtLocal(y, m, d, 9, 45),
      "FREQ=WEEKLY;BYDAY=WE",
    ));
  }

  // Mon 10:00–11:00  Weekly Sync (~10 months ago)
  {
    const [y, m, d] = pastWeekday(305, 1);
    events.push(vevent(
      "Weekly Sync",
      fmtLocal(y, m, d, 10, 0),
      fmtLocal(y, m, d, 11, 0),
      "FREQ=WEEKLY;BYDAY=MO",
    ));
  }

  // Tue 11:00–12:00  Design Review (weekly, ~8 months ago)
  {
    const [y, m, d] = pastWeekday(245, 2);
    events.push(vevent(
      "Design Review",
      fmtLocal(y, m, d, 11, 0),
      fmtLocal(y, m, d, 12, 0),
      "FREQ=WEEKLY;BYDAY=TU",
    ));
  }

  // Mon 14:00–15:30  Sprint Planning (biweekly, ~7 months ago)
  {
    const [y, m, d] = pastWeekday(210, 1);
    events.push(vevent(
      "Sprint Planning",
      fmtLocal(y, m, d, 14, 0),
      fmtLocal(y, m, d, 15, 30),
      "FREQ=WEEKLY;BYDAY=MO;INTERVAL=2",
    ));
  }

  // Thu 11:00–11:30  1:1 Check-in (weekly, ~8 months ago)
  {
    const [y, m, d] = pastWeekday(245, 4);
    events.push(vevent(
      "1:1 Check-in",
      fmtLocal(y, m, d, 11, 0),
      fmtLocal(y, m, d, 11, 30),
      "FREQ=WEEKLY;BYDAY=TH",
    ));
  }

  // Thu 09:30–09:45  Standup Thursday (weekly, ~10 months ago)
  {
    const [y, m, d] = pastWeekday(305, 4);
    events.push(vevent(
      "Standup Thursday",
      fmtLocal(y, m, d, 9, 30),
      fmtLocal(y, m, d, 9, 45),
      "FREQ=WEEKLY;BYDAY=TH",
    ));
  }

  // Fri 09:30–09:45  Standup Friday (weekly, ~10 months ago)
  {
    const [y, m, d] = pastWeekday(305, 5);
    events.push(vevent(
      "Standup Friday",
      fmtLocal(y, m, d, 9, 30),
      fmtLocal(y, m, d, 9, 45),
      "FREQ=WEEKLY;BYDAY=FR",
    ));
  }

  // Thu 14:00–15:00  Architecture Review (biweekly, ~6 months ago)
  {
    const [y, m, d] = pastWeekday(182, 4);
    events.push(vevent(
      "Architecture Review",
      fmtLocal(y, m, d, 14, 0),
      fmtLocal(y, m, d, 15, 0),
      "FREQ=WEEKLY;BYDAY=TH;INTERVAL=2",
    ));
  }

  // Fri 15:00–16:00  Team Retro (biweekly, ~5 months ago)
  {
    const [y, m, d] = pastWeekday(154, 5);
    events.push(vevent(
      "Team Retro",
      fmtLocal(y, m, d, 15, 0),
      fmtLocal(y, m, d, 16, 0),
      "FREQ=WEEKLY;BYDAY=FR;INTERVAL=2",
    ));
  }

  // 1st Tue 16:00–17:00  Monthly All-Hands (~4 months ago)
  {
    const refM = todayM - 4 <= 0 ? todayM - 4 + 12 : todayM - 4;
    const refY = todayM - 4 <= 0 ? todayY - 1 : todayY;
    const refD = new Date(refY, refM - 1, 1);
    const delta = (2 - refD.getDay() + 7) % 7; // first Tuesday
    const startD = new Date(refY, refM - 1, 1 + delta);
    events.push(vevent(
      "Monthly All-Hands",
      fmtLocal(startD.getFullYear(), startD.getMonth() + 1, startD.getDate(), 16, 0),
      fmtLocal(startD.getFullYear(), startD.getMonth() + 1, startD.getDate(), 17, 0),
      "FREQ=MONTHLY;BYDAY=1TU",
    ));
  }

  // Wed 13:00–15:00  Quarterly Review (~3 months ago, fires in window)
  {
    const [y, m, d] = pastWeekday(90, 3);
    events.push(vevent(
      "Quarterly Review",
      fmtLocal(y, m, d, 13, 0),
      fmtLocal(y, m, d, 15, 0),
      "FREQ=MONTHLY;INTERVAL=3",
    ));
  }

  // Wed 13:00–14:00  Project Deep-dive (weekly, ~6 months ago) — overlaps with Legacy
  {
    const [y, m, d] = pastWeekday(182, 3);
    events.push(vevent(
      "Project Deep-dive",
      fmtLocal(y, m, d, 13, 0),
      fmtLocal(y, m, d, 14, 0),
      "FREQ=WEEKLY;BYDAY=WE",
    ));
  }

  // Wed 13:00–13:30  Legacy Checkpoint (weekly, >180 days ago, no UNTIL = orphaned)
  {
    const [y, m, d] = pastWeekday(365, 3);
    events.push(vevent(
      "Legacy Checkpoint",
      fmtLocal(y, m, d, 13, 0),
      fmtLocal(y, m, d, 13, 30),
      "FREQ=WEEKLY;BYDAY=WE",
    ));
  }

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Revenant//EN",
    "CALSCALE:GREGORIAN",
    ...events,
    "END:VCALENDAR",
  ].join("\n");
}

export const SAMPLE_ICS = genSampleIcs();
