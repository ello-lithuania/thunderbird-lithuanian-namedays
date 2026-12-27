// Pure calendar logic. No browser APIs here, so it can be tested with Node.
import { NAMEDAYS } from "./data/namedays.js";

const pad = (n) => String(n).padStart(2, "0");

/** "MM-DD" key of a Date in local time. */
export const keyOf = (date) => `${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** Names celebrated on the given Date. */
export const namesOn = (date) => NAMEDAYS[keyOf(date)] ?? [];

/** A new Date moved by whole calendar days (noon, so clock changes do not matter). */
export const addDays = (date, days) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days, 12);

/** Lower case without diacritics: "Žydrūnė" -> "zydrune". */
export const fold = (text) =>
  text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

/** Next Date on or after `from` with the given "MM-DD" key. 29 February waits for a leap year. */
export function nextDate(key, from) {
  const [month, day] = key.split("-").map(Number);
  const start = addDays(from, 0);
  for (let year = start.getFullYear(); ; year++) {
    const date = new Date(year, month - 1, day, 12);
    if (date.getDate() === day && date >= start) {
      return date;
    }
  }
}

const INDEX = new Map();
for (const [key, names] of Object.entries(NAMEDAYS)) {
  for (const name of names) {
    INDEX.set(name, [...(INDEX.get(name) ?? []), key]);
  }
}

/**
 * Names that start with the query. An exact match comes first, the rest are
 * alphabetical. Each result has the name's dates, nearest first.
 */
export function search(query, from, limit = 6) {
  const wanted = fold(query);
  if (!wanted) {
    return { results: [], more: false };
  }
  const found = [...INDEX.keys()]
    .filter((name) => fold(name).startsWith(wanted))
    .sort((a, b) => (fold(b) === wanted) - (fold(a) === wanted) || a.localeCompare(b, "lt"));
  return {
    results: found.slice(0, limit).map((name) => ({
      name,
      dates: INDEX.get(name).map((key) => nextDate(key, from)).sort((a, b) => a - b),
    })),
    more: found.length > limit,
  };
}
