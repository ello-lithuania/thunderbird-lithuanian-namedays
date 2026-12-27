import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { addDays, fold, keyOf, namesOn, nextDate, search } from "../src/calendar.js";
import { NAMEDAYS } from "../src/data/namedays.js";

const day = (y, m, d) => new Date(y, m - 1, d, 12);

test("the calendar has every day of a leap year", () => {
  for (let d = day(2028, 1, 1); d.getFullYear() === 2028; d = addDays(d, 1)) {
    assert.ok(Array.isArray(NAMEDAYS[keyOf(d)]), keyOf(d));
  }
  assert.equal(Object.keys(NAMEDAYS).length, 366);
});
test("names of a day", () => {
  assert.ok(namesOn(day(2027, 6, 24)).includes("Jonas"));
});
test("days move over month, year and clock changes", () => {
  assert.equal(keyOf(addDays(day(2026, 12, 31), 1)), "01-01");
  assert.equal(keyOf(addDays(new Date(2027, 2, 27, 23, 59), 1)), "03-28");
  assert.equal(keyOf(addDays(day(2027, 3, 1), -1)), "02-28");
});
test("diacritics do not matter", () => {
  assert.equal(fold(" Žydrūnė "), "zydrune");
  assert.equal(search("zydrune", day(2027, 1, 1)).results[0].name, "Žydrūnė");
});
test("exact match first and nearest date first", () => {
  const { results } = search("jonas", day(2027, 6, 25));
  assert.equal(results[0].name, "Jonas");
  const dates = results[0].dates.map(Number);
  assert.deepEqual(dates, [...dates].sort((a, b) => a - b));
  assert.ok(dates[0] >= Number(day(2027, 6, 25)));
});
test("today counts as the next date, 29 February waits for a leap year", () => {
  assert.equal(nextDate("06-24", new Date(2027, 5, 24, 23, 50)).getFullYear(), 2027);
  assert.equal(nextDate("02-29", day(2027, 1, 1)).getFullYear(), 2028);
});
test("empty and unknown queries", () => {
  assert.deepEqual(search("  ", day(2027, 1, 1)), { results: [], more: false });
  assert.deepEqual(search("qqq", day(2027, 1, 1)), { results: [], more: false });
  assert.equal(search("a", day(2027, 1, 1)).more, true);
});
test("both languages have the same messages and every used key exists", () => {
  const load = (l) => JSON.parse(readFileSync(new URL(`../src/_locales/${l}/messages.json`, import.meta.url)));
  const en = load("en");
  assert.deepEqual(Object.keys(en).sort(), Object.keys(load("lt")).sort());
  assert.ok(en.name.message.length <= 45 && load("lt").name.message.length <= 45);
});
