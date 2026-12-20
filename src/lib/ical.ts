import { kinds } from '#lib/kinds';

/** One all-day event. `date` is YYYY-MM-DD. The alert fires 1 day before. */
export type CalEvent = { uid: string; date: string; summary: string };

const escapeText = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

/** Fold a line at 75 octets without splitting a UTF-8 character; continuation lines start with a space. */
function fold(line: string): string {
  const out: string[] = [];
  let cur = '', bytes = 0, limit = 75;
  for (const ch of line) {
    const n = new TextEncoder().encode(ch).length;
    if (bytes + n > limit) { out.push(cur); cur = ''; bytes = 0; limit = 74; }
    cur += ch; bytes += n;
  }
  out.push(cur);
  return out.join('\r\n ');
}

const compact = (d: string) => d.replaceAll('-', '');
const nextDay = (d: string) => compact(new Date(Date.parse(d + 'T00:00:00Z') + 864e5).toISOString().slice(0, 10));

/** A complete iCalendar file (RFC 5545), CRLF line endings. One event gives a single-date file. */
export function icalendar(events: CalEvent[], now = new Date()): string {
  const stamp = now.toISOString().replace(/[-:]|\.\d+/g, '');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Paw Pages//Calendar feed//EN', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Paw Pages'];
  for (const e of events) {
    const summary = escapeText(e.summary);
    lines.push(
      'BEGIN:VEVENT', `UID:${e.uid}@pawpages`, `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${compact(e.date)}`, `DTEND;VALUE=DATE:${nextDay(e.date)}`, `SUMMARY:${summary}`,
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:-P1D', `DESCRIPTION:${summary}`, 'END:VALARM',
      'END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return lines.map(fold).join('\r\n') + '\r\n';
}

/** The one mapping from a due entry to an event, shared by the feed and the single-date download. */
export const dueEvent = (r: Record<string, unknown>): CalEvent => ({
  uid: r.entry_id as string,
  date: r.due_on as string,
  summary: `${r.pet_name}: ${r.kind ? `${kinds[r.kind as keyof typeof kinds]} – ` : ''}${r.title}`
});
