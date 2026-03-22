# Delta Rail

Delta Rail is a natural-language USDC payment agent that settles on Celo.

It interprets requests like:
- `how much usdc do i have`
- `send 0.7 usd to test.merkim.eth`
- `send 2 usd to merkim.eth`

and turns them into a real execution flow:
1. parse the request
2. resolve the ENS recipient
3. inspect balances across tracked chains
4. decide whether direct Celo settlement is possible
5. bridge to Celo if needed
6. execute the final USDC transfer on Celo
7. report the actual final result with fees

## Why Delta Rail exists
Stablecoin payments are still fragmented across chains. Users know what they want to do, but not necessarily:
- where their funds currently sit
- whether they have enough on the destination chain
- which bridge path to use
- how much the total cost will be

Delta Rail handles those steps for a narrow but real use case: **USDC payments that settle on Celo**.

## Why this is agentic
Delta Rail is not a simple transfer form. It reasons over:
- user intent
- ENS resolution
- per-chain balances
- bridge necessity
- source-chain selection
- whether final settlement is actually possible
- final reporting after execution

## Why Celo
Celo is used as the final settlement rail because it is stablecoin-friendly, inexpensive to transact on, and supports paying gas in stablecoins. Delta Rail uses Celo for the final payment step and sources funds from other chains when needed.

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
- cross-chain USDC balance checks
- direct Celo USDC send
- LI.FI-backed bridge execution to Celo
- automatic bridge-then-send orchestration
- gas paid in USDC on Celo
- final reporting with amount sent, gas paid, and bridge fees

## Repo structure
- `docs/architecture.md` — system design
- `docs/mvp-plan.md` — implementation phases and demo plan
- `docs/demo-script.md` — suggested live demo flow
- `docs/interface-behavior.md` — interface and reply behavior
- `docs/build-story.md` — build narrative and key design decisions
- `SUBMISSION.md` — submission-ready summary draft
- `src/parser/` — natural language parsing
- `src/resolver/` — ENS resolution
- `src/balance/` — USDC balance checks across tracked chains
- `src/funding/` — funding plan and source-chain selection
- `src/bridge/` — bridge quote and LI.FI-backed bridge execution
- `src/executor/` — real Celo USDC transfer execution
- `src/flow/` — orchestration for direct send vs bridge-then-send
- `src/receipt/` — receipt and report structures

## Session account env
Delta Rail loads its local agent wallet from `.env`:
- `DELTA_RAIL_SESSION_PRIVATE_KEY`
- `DELTA_RAIL_SESSION_ADDRESS`

## Product rules
- `USD` is interpreted as `USDC`
- `me` refers to the Delta Rail wallet by default
- direct send is used when Celo balance is sufficient for the requested amount plus headroom
- bridge is used when direct send is not sufficient
- user-facing answers should reflect the actual final process outcome, not the intended path

## Scripts
- `npm run demo` — parser + preview demo
- `npm run balances` — inspect balances across tracked chains
- `npm run query -- "how much usdc do i have"` — natural-language balance query demo
- `npm run funding -- 5` — plan how to source and bridge enough USDC to Celo
- `npm run bridge -- <fromChainId> <amount>` — execute a LI.FI-backed USDC bridge to Celo
- `npm run execute -- <recipient> <amount>` — direct Celo USDC send
- `npm run send -- <recipient> <amount>` — automatic direct-send or bridge-then-send flow

## Demo-ready examples
- `npm run balances`
- `npm run send -- test.merkim.eth 0.7`
- `npm run bridge -- 8453 0.5`
- `npm run send -- test.merkim.eth 2`

## Try Delta Rail on Telegram
Where relevant, Delta Rail can also be tried through:
- `@delta_open_claw_bot`

## Track fit
- Best Agent on Celo
- Agents With Receipts — ERC-8004
- ENS / naming-resolution-aligned angle

## Open source repo
https://github.com/merdikim/delta-rail

## Current status
Delta Rail is a real, narrow, hackathon-ready payment agent.

The strongest path today is:
- USDC
- Celo settlement
- ENS recipient resolution
- bridge when needed
- honest final reporting
