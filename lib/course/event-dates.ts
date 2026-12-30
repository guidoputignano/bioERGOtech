/**
 * The dates of the events that staff add from the admin tools.
 *
 * `events.event_date` is free text ("Feb 15", "Mar 2026", "10-11 December
 * 2026", "2026-12-10"), so nothing in the database says whether an event is
 * over. The participants' space must never announce a past date: a text that
 * cannot be read with confidence gives null, and the event is not shown.
 *
 * No imports, so that tests/portal.test.mjs can load it as it is.
 */

const MONTHS = [
  ["jan", "gen"], ["feb"], ["mar"], ["apr"], ["may", "mag"], ["jun", "giu"],
  ["jul", "lug"], ["aug", "ago"], ["sep", "set"], ["oct", "ott"], ["nov"], ["dec", "dic"],
];

const monthOf = (word: string): number => {
  const w = word.toLowerCase();
  return w.length < 3 ? -1 : MONTHS.findIndex((names) => names.some((n) => w.startsWith(n)));
};

/** The end of a day, in UTC. Null when the day does not exist (31 February). */
function endOf(year: number, month: number, day: number): Date | null {
  const d = new Date(Date.UTC(year, month, day, 23, 59, 59));
  return d.getUTCMonth() === month && d.getUTCDate() === day ? d : null;
}

/**
 * The last day an event_date speaks of. A month alone ends on its last day. A
 * date without a year is the first one after the event was created.
 */
export function lastDay(text: string, createdAt?: string | null): Date | null {
  const t = text.trim();

  const iso = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (iso) return endOf(+iso[1], +iso[2] - 1, +iso[3]);
  const european = t.match(/^(\d{1,2})[/.](\d{1,2})[/.](\d{4})$/);
  if (european) return endOf(+european[3], +european[2] - 1, +european[1]);

  // The last month named: "30 November to 2 December 2026" ends in December.
  const named = [...t.matchAll(/\p{L}+/gu)].filter((m) => monthOf(m[0]) >= 0).at(-1);
  if (!named) return null;
  const month = monthOf(named[0]);
  const year = t.match(/\b(20\d{2})\b/);

  // The days of that month: "10-11 December" before it, "Feb 15-16" after it.
  const days = (part: string) => [...part.matchAll(/(?<![\d:.])(\d{1,2})(?![\d:.])/g)].map((m) => +m[1]);
  const before = days(t.slice(0, named.index).split(/\p{L}{3,}/u).at(-1) ?? "");
  const after = days(t.slice(named.index! + named[0].length).split(/[,\p{L}]/u)[0]);
  const day = (before.length ? before : after).at(-1);

  const inYear = (y: number) => (day ? endOf(y, month, day) : new Date(Date.UTC(y, month + 1, 0, 23, 59, 59)));
  if (year) return inYear(+year[1]);

  const created = createdAt ? new Date(createdAt) : null;
  if (!created || Number.isNaN(created.getTime())) return null;
  const same = inYear(created.getUTCFullYear());
  return same && same < created ? inYear(created.getUTCFullYear() + 1) : same;
}
