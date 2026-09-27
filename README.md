# evfilter-cli

Terse TypeScript CLI that turns a block window and topic list into an eth_getLogs filter. It only builds JSON; no RPC calls, no dependencies.

```sh
node --experimental-strip-types src/cli.ts 18000000-18001000 --topic 0xdd --topic 0xaa,0xbb --address 0x0000000000000000000000000000000000000001
```

Output uses hex quantities:

```json
{
  "fromBlock": "0x112a880",
  "toBlock": "0x112ac68",
  "address": "0x0000000000000000000000000000000000000001",
  "topics": ["0xdd", ["0xaa", "0xbb"]]
}
```

Run tests with `npm test`.
