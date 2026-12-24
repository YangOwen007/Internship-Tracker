import test from "node:test";
import assert from "node:assert/strict";
import { paginate } from "@/lib/pagination";

test("a thousand-record collection renders at most 25 rows on each default page", () => {
  const records = Array.from({ length: 1000 }, (_, index) => index);
  const page = paginate(records, 2);
  assert.equal(page.items.length, 25);
  assert.equal(page.start, 26);
  assert.equal(page.end, 50);
  assert.equal(page.pageCount, 40);
  assert.equal(page.items[0], 25);
  assert.equal(records.length, 1000);
});

test("pagination clamps stale, empty, and invalid page requests", () => {
  assert.equal(paginate([], 100).page, 1);
  assert.equal(paginate([], 1).start, 0);
  assert.equal(paginate([1, 2], Infinity).page, 1);
  assert.equal(paginate([1, 2], -3).page, 1);
  assert.equal(paginate([1, 2], 10, 1).page, 2);
  for (const size of [0, -1, 0.5, 101, Infinity])
    assert.throws(() => paginate([], 1, size), RangeError);
});
