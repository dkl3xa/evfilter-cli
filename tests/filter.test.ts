import assert from "node:assert/strict";
import test from "node:test";

import {
  buildFilter,
  formatFilter,
  parseBlockWindow,
  parseTopics,
  validateAddress,
} from "../src/filter.ts";

test("parses decimal and hex windows", () => {
  assert.deepEqual(parseBlockWindow("18000000-18001000"), {
    fromBlock: 18000000,
    toBlock: 18001000,
  });
  assert.deepEqual(parseBlockWindow("0x10-0x1f"), { fromBlock: 16, toBlock: 31 });
  assert.deepEqual(parseBlockWindow("42"), { fromBlock: 42, toBlock: 42 });
});

test("rejects malformed or reversed windows", () => {
  assert.throws(() => parseBlockWindow("100-99"), /reversed/);
  assert.throws(() => parseBlockWindow("1-2-3"), /invalid/);
  assert.throws(() => parseBlockWindow(""), /empty/);
  assert.throws(() => parseBlockWindow("12-"), /invalid/);
  assert.throws(() => parseBlockWindow("0x"), /invalid block number/);
});

test("parses repeated topics and alternatives", () => {
  assert.deepEqual(parseTopics(["0xdd", "0xaa,0xbb", "*"]), [
    "0xdd",
    ["0xaa", "0xbb"],
    null,
  ]);
});

test("rejects invalid topics", () => {
  assert.throws(() => parseTopics(["not-hex"]), /invalid topic/);
  assert.throws(() => parseTopics(["0xaa,"]), /invalid topic/);
  assert.throws(() => parseTopics([""]), /empty topic/);
});

test("builds a filter with quantities and lowercased address", () => {
  const window = parseBlockWindow("18000000-18000010");
  const topics = parseTopics(["0xDD", "0xAA,0xBB"]);
  const filter = buildFilter(window, topics, "0xABCDEFabcdefABCDEFabcdefABCDEFabcdefABCD");
  assert.equal(filter.fromBlock, "0x112a880");
  assert.equal(filter.toBlock, "0x112a88a");
  assert.equal(filter.address, "0xabcdefabcdefabcdefabcdefabcdefabcdefabcd");
  assert.deepEqual(filter.topics, ["0xdd", ["0xaa", "0xbb"]]);
});

test("omits empty topics and formats JSON", () => {
  const filter = buildFilter(parseBlockWindow("1-2"));
  assert.equal(filter.topics, undefined);
  const text = formatFilter(filter);
  assert.match(text, /"fromBlock": "0x1"/);
  assert.match(text, /"toBlock": "0x2"/);
});

test("validates addresses", () => {
  assert.equal(
    validateAddress("0x0000000000000000000000000000000000000001"),
    "0x0000000000000000000000000000000000000001",
  );
  assert.throws(() => validateAddress("0x1234"), /invalid address/);
});
