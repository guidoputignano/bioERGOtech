// Run with: npm run test:portal   (node --test, Node 22.6+ strips the types)
import { test } from "node:test";
import assert from "node:assert/strict";
import { lastDay } from "../lib/course/event-dates.ts";

const day = (text, created) => lastDay(text, created)?.toISOString().slice(0, 10) ?? null;

test("dates with a year", () => {
  assert.equal(day("2026-12-10"), "2026-12-10");
  assert.equal(day("10/12/2026"), "2026-12-10");
  assert.equal(day("10 December 2026"), "2026-12-10");
  assert.equal(day("December 10, 2026"), "2026-12-10");
  assert.equal(day("10 dicembre 2026, ore 15:00"), "2026-12-10");
  assert.equal(day("Dec 10 2026"), "2026-12-10");
});

test("a range ends on its last day, a month on its last one", () => {
  assert.equal(day("10-11 December 2026"), "2026-12-11");
  assert.equal(day("Feb 15-16, 2027"), "2027-02-16");
  assert.equal(day("30 November to 2 December 2026"), "2026-12-02");
  assert.equal(day("Feb 2027"), "2027-02-28");
});

test("without a year it is the first date after the event was created", () => {
  assert.equal(day("Feb 15", "2026-01-20T10:00:00Z"), "2026-02-15");
  assert.equal(day("Feb 15", "2026-11-20T10:00:00Z"), "2027-02-15");
  assert.equal(day("Feb 15"), null);
});

test("what cannot be read is not a date", () => {
  for (const t of ["", "TBC", "soon", "Spring 2027", "31 February 2027"]) assert.equal(day(t, "2026-01-01"), null);
});
