import test from "node:test";
import assert from "node:assert/strict";
import { createDemoApplications } from "@/lib/demo-data";
import { summarizeApplications } from "@/lib/dashboard-summary";
import { statuses } from "@/lib/applications";

test("demo is deterministic, fictional, and covers the full pipeline without a database", () => {
  const now = new Date("2026-12-23T12:00:00Z");
  const records = createDemoApplications(now);
  assert.deepEqual(records, createDemoApplications(now));
  assert.equal(records.length, 32);
  assert.equal(new Set(records.map((record) => record.id)).size, 32);
  assert.deepEqual(
    [...new Set(records.map((record) => record.status))].sort(),
    [...statuses].sort(),
  );
  assert.ok(
    records.every(
      (record) =>
        record.tags.includes("fictional-demo") &&
        record.notes.startsWith("Fictional example.") &&
        new URL(record.jobLink).hostname === "example.com",
    ),
  );
  assert.equal(
    summarizeApplications(records, now).statusBreakdown.reduce(
      (sum, entry) => sum + entry.value,
      0,
    ),
    32,
  );
});

test("demo dates follow the review date instead of going stale next recruiting season", () => {
  const first = createDemoApplications(new Date("2027-06-01T12:00:00Z"));
  const second = createDemoApplications(new Date("2028-06-01T12:00:00Z"));
  assert.equal(first[0].appliedAt, "2027-06-01");
  assert.equal(second[0].appliedAt, "2028-06-01");
});
