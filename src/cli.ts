import { pathToFileURL } from "node:url";

import {
  buildFilter,
  formatFilter,
  parseBlockWindow,
  parseTopics,
  validateAddress,
} from "./filter.ts";

const USAGE = `usage: evfilter <from>-<to> [--topic <spec>]... [--address <0x...>]

Build an eth_getLogs filter from a block window and topic list.

options:
  --topic <spec>    repeatable; comma-separated values become alternatives
  --address <hex>   40-byte contract address
  -h, --help        show this text`;

interface CliOptions {
  window: string;
  topics: string[];
  address?: string;
}

function parseArgs(argv: string[]): CliOptions | null {
  if (argv.length === 0 || argv.includes("-h") || argv.includes("--help")) {
    return null;
  }
  const topics: string[] = [];
  let address: string | undefined;
  let window: string | undefined;

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--topic") {
      const value = argv[index + 1];
      if (value === undefined) {
        throw new Error("--topic requires a value");
      }
      topics.push(value);
      index += 1;
      continue;
    }
    if (arg === "--address") {
      const value = argv[index + 1];
      if (value === undefined) {
        throw new Error("--address requires a value");
      }
      address = value;
      index += 1;
      continue;
    }
    if (arg.startsWith("-")) {
      throw new Error(`unknown option: ${arg}`);
    }
    if (window !== undefined) {
      throw new Error(`unexpected argument: ${arg}`);
    }
    window = arg;
  }

  if (window === undefined) {
    throw new Error("missing block window");
  }
  return { window, topics, address };
}

export function main(argv: string[]): number {
  let options: CliOptions | null;
  try {
    options = parseArgs(argv);
  } catch (error) {
    console.error(`evfilter: ${(error as Error).message}`);
    console.error(USAGE);
    return 2;
  }
  if (options === null) {
    console.log(USAGE);
    return 0;
  }

  try {
    const window = parseBlockWindow(options.window);
    const topics = parseTopics(options.topics);
    const address = options.address === undefined ? undefined : validateAddress(options.address);
    console.log(formatFilter(buildFilter(window, topics, address)));
    return 0;
  } catch (error) {
    console.error(`evfilter: ${(error as Error).message}`);
    return 2;
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  process.exitCode = main(process.argv.slice(2));
}
