import test from "node:test";
import assert from "node:assert/strict";
import { isSessionVersionCurrent } from "@/lib/session-version";

test("sessions require the current integer revocation counter", () => {
  assert.equal(isSessionVersionCurrent(0, 0), true);
  assert.equal(isSessionVersionCurrent(4, 4), true);
  for (const claim of [undefined, null, "0", -1, 0.5, NaN, Infinity, 0]) {
    assert.equal(isSessionVersionCurrent(claim, 1), false);
  }
  assert.equal(isSessionVersionCurrent(undefined, 0), false);
});
