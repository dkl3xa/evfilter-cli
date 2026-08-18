export interface BlockWindow {
  fromBlock: number;
  toBlock: number;
}

export type TopicFilter = string | string[] | null;

const DECIMAL_QUANTITY = /^[0-9]+$/;
const HEX_QUANTITY = /^0x[0-9a-f]+$/i;
const TOPIC_PATTERN = /^0x[0-9a-f]{2,64}$/i;
const ADDRESS_PATTERN = /^0x[0-9a-f]{40}$/i;

function parseBlockNumber(raw: string): number {
  const text = raw.trim();
  if (text.length === 0) {
    throw new Error("empty block number");
  }
  const value = HEX_QUANTITY.test(text)
    ? Number.parseInt(text.slice(2), 16)
    : DECIMAL_QUANTITY.test(text)
      ? Number.parseInt(text, 10)
      : Number.NaN;
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new Error(`invalid block number: ${raw}`);
  }
  return value;
}

export function parseBlockWindow(raw: string): BlockWindow {
  const text = raw.trim();
  if (text.length === 0) {
    throw new Error("empty block window");
  }
  const parts = text.split("-");
  if (parts.length > 2 || parts.some((part) => part.trim().length === 0)) {
    throw new Error(`invalid block window: ${raw}`);
  }
  const fromBlock = parseBlockNumber(parts[0]);
  const toBlock = parts.length === 2 ? parseBlockNumber(parts[1]) : fromBlock;
  if (toBlock < fromBlock) {
    throw new Error(`block window is reversed: ${raw}`);
  }
  return { fromBlock, toBlock };
}

function parseTopic(raw: string): string | null {
  const text = raw.trim();
  if (text === "*" || text.toLowerCase() === "null") {
    return null;
  }
  if (!TOPIC_PATTERN.test(text)) {
    throw new Error(`invalid topic: ${raw}`);
  }
  return text.toLowerCase();
}

export function parseTopics(specs: string[]): TopicFilter[] {
  const topics: TopicFilter[] = [];
  for (const spec of specs) {
    const text = spec.trim();
    if (text.length === 0) {
      throw new Error("empty topic");
    }
    if (text.includes(",")) {
      const alternatives = text.split(",").map((part) => parseTopic(part));
      if (alternatives.some((topic) => topic === null)) {
        throw new Error("null cannot be combined with alternatives");
      }
      topics.push(alternatives as string[]);
      continue;
    }
    topics.push(parseTopic(text));
  }
  return topics;
}

export function validateAddress(raw: string): string {
  const text = raw.trim();
  if (!ADDRESS_PATTERN.test(text)) {
    throw new Error(`invalid address: ${raw}`);
  }
  return text.toLowerCase();
}
