# Delta Rail

Delta Rail is a natural-language wallet agent focused on USDC payments that settle on Celo.

It turns requests like:
- `how much usdc do i have`
- `send 0.7 usd to test.merkim.eth`
- `send 2 usd to merkim.eth`

into a structured execution flow:
1. parse intent
2. resolve recipient
3. inspect balances across tracked chains
4. decide direct Celo send vs bridge-then-send
5. execute
6. return a final report with costs

## Why

Delta Rail is designed to make stablecoin payments feel conversational while staying honest about what actually happened.

The product emphasizes:
- balance awareness across chains
- Celo as the final settlement rail
- USDC as the current payment asset
- gas paid in USDC on Celo
- final reporting based on the real process outcome

## Target tracks

- Best Agent on Celo
- Agents With Receipts — ERC-8004
- ENS / identity-aligned naming and resolution track

## Current supported scope

### Asset
- USDC only

### Settlement chain
- Celo

### Tracked source chains
- Ethereum
- Optimism
- Arbitrum
- Base
- Polygon (USDC PoS)
- Celo

### Supported behaviors
- ENS resolution for `.eth`
- per-chain USDC balance checks
- direct Celo USDC send
- LI.FI-backed bridge to Celo
- automatic bridge-then-send flow
- gas paid in USDC on Celo
- final reporting of amount sent, gas paid, and bridge fees when applicable

## Repo structure

- `docs/architecture.md` — system design
- `docs/mvp-plan.md` — implementation phases and demo plan
- `docs/demo-script.md` — recommended live demo flow
- `docs/interface-behavior.md` — user-facing behavior rules
- `src/types.ts` — shared contracts
- `src/parser/` — natural language -> structured intent
- `src/resolver/` — ENS resolution
- `src/policy/` — safety rules
- `src/simulator/` — preview generation
- `src/balance/` — tracked USDC + native balance checks
- `src/funding/` — funding plan and source selection
- `src/bridge/` — live quote lookup and LI.FI-backed bridge execution
- `src/executor/` — real Celo USDC transaction execution
- `src/flow/` — orchestration for direct send vs bridge-then-send
- `src/receipt/` — receipt/report objects

## Session account env

Delta Rail loads its local agent wallet from `.env`:

- `DELTA_RAIL_SESSION_PRIVATE_KEY`
- `DELTA_RAIL_SESSION_ADDRESS`

## Key rules

- `USD` is treated as `USDC`
- `me` refers to the Delta Rail wallet by default
- direct send is used when Celo balance is sufficient after reserving gas
- bridge is used only when direct send is not sufficient
- user-facing answers should match the actual final process outcome

## Max sendable logic

Delta Rail maintains a small USDC reserve on Celo for gas.

That means:
- displayed Celo balance is not always the same as safe direct-send capacity
- direct-send decisions use a `max sendable now` calculation based on estimated Celo gas in USDC plus a margin
- bridge flows target the requested amount plus estimated Celo gas reserve and a safety buffer
- bridge flows also re-check actual Celo balance after the bridge before final send

## Scripts

- `npm run demo` — parser + preview demo
- `npm run balances` — inspect balances across tracked chains
- `npm run query -- "how much usdc do i have"` — natural-language balance query demo
- `npm run funding -- 5` — plan how to source and bridge enough USDC to Celo
- `npm run bridge -- <fromChainId> <amount>` — execute a LI.FI-backed USDC bridge to Celo
- `npm run execute -- <recipient> <amount>` — direct Celo USDC send
- `npm run send -- <recipient> <amount>` — automatic direct-send or bridge-then-send flow

## Demo-ready examples

- `npm run send -- test.merkim.eth 0.7`
- `npm run send -- test.merkim.eth 2`
- `npm run balances`

## Current status

Submission-oriented and improving.

The direct Celo send path is in good shape.
The bridge-then-send path is implemented, but still needs further real-world stabilization across source chains.
