import test from "node:test";
import assert from "node:assert/strict";
import {
  buildWeeklyApplications,
  getDashboardMetrics,
  MAX_CHART_WEEKS,
} from "@/lib/applications";
import { summarizeApplications } from "@/lib/dashboard-summary";
import { applicationFixture as record } from "./fixtures";

const now = new Date("2026-12-23T23:50:00Z");

test("all-time history includes the oldest record regardless of input order", () => {
  const records = [
    record({ appliedAt: "2026-12-23" }),
    record({ appliedAt: "2026-09-01" }),
    record({ appliedAt: "2026-11-01" }),
  ];
  const history = buildWeeklyApplications(records, "all", now);
  assert.ok(history.length > 12);
  assert.equal(
    history.reduce((sum, week) => sum + week.value, 0),
    3,
  );
  assert.deepEqual(
    history,
    buildWeeklyApplications([...records].reverse(), "all", now),
  );
});

test("weekly buckets use Monday UTC boundaries across year transitions", () => {
  const history = buildWeeklyApplications(
    [
      record({ appliedAt: "2026-12-27" }),
      record({ appliedAt: "2026-12-28" }),
      record({ appliedAt: "2027-01-03" }),
    ],
    2,
    new Date("2027-01-03T23:59:00Z"),
  );
  assert.deepEqual(
    history.map((week) => week.value),
    [1, 2],
  );
});

test("charts reject malformed/future calendar dates and preserve zero buckets", () => {
  const records = ["invalid", "2026-02-30", "2027-01-01"].map((appliedAt) =>
    record({ appliedAt }),
  );
  const history = buildWeeklyApplications(records, 6, now);
  assert.equal(history.length, 6);
  assert.ok(history.every((week) => week.value === 0));
  assert.equal(buildWeeklyApplications([], "all", now).length, 1);
});

test("pathological chart inputs cannot allocate unbounded bucket arrays", () => {
  assert.equal(
    buildWeeklyApplications([record({ appliedAt: "0001-01-01" })], "all", now)
      .length,
    MAX_CHART_WEEKS,
  );
  assert.equal(buildWeeklyApplications([], 0, now).length, 1);
  assert.equal(buildWeeklyApplications([], Infinity, now).length, 6);
  assert.equal(
    buildWeeklyApplications([], 1000000, now).length,
    MAX_CHART_WEEKS,
  );
});

test("rates exclude unsubmitted/archived records and upcoming deadlines exclude closed/past records", () => {
  const metrics = getDashboardMetrics(
    [
      record({ status: "interested" }),
      record({ status: "archived" }),
      record({ status: "applied", nextDeadline: "2026-12-24" }),
      record({ status: "interview", nextDeadline: "2026-12-23" }),
      record({ status: "offer", nextDeadline: "2026-12-30" }),
      record({ status: "applied", nextDeadline: "2026-12-22" }),
    ],
    now,
  );
  assert.equal(metrics.total, 6);
  assert.equal(metrics.submitted, 4);
  assert.equal(metrics.responseRate, 50);
  assert.equal(metrics.interviewRate, 50);
  assert.equal(metrics.offerRate, 25);
  assert.equal(metrics.deadlines, 2);
  assert.equal(
    getDashboardMetrics([record({ status: "interested" })], now).responseRate,
    0,
  );
});

test("priority queue distinguishes overdue/today/future dates and ignores closed records", () => {
  const summary = summarizeApplications(
    [
      record({ id: "today", nextDeadline: "2026-12-23" }),
      record({ id: "overdue", nextDeadline: "2026-12-21" }),
      record({ id: "future", nextDeadline: "2026-12-24" }),
      record({ id: "closed", status: "offer", nextDeadline: "2026-12-01" }),
      record({ id: "follow-up", status: "final_round" }),
      record({ id: "no-action" }),
    ],
    now,
  );
  assert.deepEqual(
    summary.priorityQueue.map(({ id, urgencyLabel }) => [id, urgencyLabel]),
    [
      ["overdue", "Overdue by 2 days"],
      ["today", "Due today"],
      ["future", "Due in 1 day"],
      ["follow-up", "Follow up soon"],
    ],
  );
  assert.equal(
    summary.statusBreakdown.reduce((sum, entry) => sum + entry.value, 0),
    6,
  );
});

test("large histories count each record once and do not mutate input", () => {
  const records = Array.from({ length: 10000 }, (_, index) =>
    record({ id: String(index) }),
  );
  assert.equal(
    buildWeeklyApplications(records, 6, now).reduce(
      (sum, week) => sum + week.value,
      0,
    ),
    10000,
  );
  assert.equal(records[0].id, "0");
});
