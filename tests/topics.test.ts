import assert from "node:assert/strict";
import test from "node:test";

import { buildFilter, parseBlockWindow, parseTopics } from "../src/filter.ts";

test("accepts wildcard and null topics", () => {
  assert.deepEqual(parseTopics(["*", "NULL"]), [null, null]);
});

test("keeps alternatives as arrays", () => {
  assert.deepEqual(parseTopics(["0xaa,0xbb"]), [["0xaa", "0xbb"]]);
});

test("rejects null mixed with alternatives", () => {
  assert.throws(() => parseTopics(["0xaa,*"]), /null cannot be combined/);
});

test("includes topic positions in built filters", () => {
  const filter = buildFilter(parseBlockWindow("5-6"), parseTopics(["0xdd", "*"]));
  assert.deepEqual(filter.topics, ["0xdd", null]);
});
