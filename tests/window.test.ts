import assert from "node:assert/strict";
import test from "node:test";

import { parseBlockWindow } from "../src/filter.ts";

test("accepts whitespace around window parts", () => {
  assert.deepEqual(parseBlockWindow(" 10 - 20 "), { fromBlock: 10, toBlock: 20 });
});

test("accepts a single block", () => {
  assert.deepEqual(parseBlockWindow("0x2a"), { fromBlock: 42, toBlock: 42 });
});

test("rejects empty and reversed windows", () => {
  assert.throws(() => parseBlockWindow("   "), /empty block window/);
  assert.throws(() => parseBlockWindow("20-10"), /reversed/);
  assert.throws(() => parseBlockWindow("-1"), /invalid/);
});
