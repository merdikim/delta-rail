# AGENTS.md

## Agent name
Delta Rail

## What Delta Rail is
Delta Rail is a natural-language USDC payment agent that settles on Celo.

It interprets user requests such as:
- `how much usdc do i have`
- `send 0.7 usd to test.merkim.eth`
- `send 2 usd to merkim.eth`

and turns them into a real execution flow that can:
1. parse intent
2. resolve ENS recipients
3. inspect balances across tracked chains
4. decide whether a direct Celo send is possible
5. bridge USDC to Celo if needed
6. execute the final Celo USDC transfer
7. report the actual final outcome with costs

## Current scope

### Supported asset
- USDC only

### Settlement chain
- Celo

### Tracked chains
- Ethereum
- Optimism
- Arbitrum
- Base
- Polygon (USDC PoS)
- Celo

### Supported identity layer
- ENS (`.eth`) resolution for recipients

## Agent interface conventions
- `USD` is interpreted as `USDC`
- `me` refers to the Delta Rail wallet by default
- user-facing answers should always reflect the **actual final process outcome**, not the intended path

## Core capabilities

### 1. Balance discovery
Delta Rail can inspect USDC balances across tracked chains and summarize:
- total USDC
- per-chain USDC
- whether Celo has enough for direct settlement

### 2. ENS-aware payments
Delta Rail can accept ENS names like `test.merkim.eth`, resolve them, and use the resolved address as the transfer recipient.

### 3. Direct Celo send
If sufficient USDC is already available on Celo, Delta Rail can:
- transfer USDC on Celo
- pay gas in USDC using Celo fee abstraction
- return the tx hash and final cost report

### 4. Bridge-then-send flow
If sufficient USDC is not on Celo, Delta Rail can:
- inspect other chains for available USDC
- choose a bridge source from fresh balances
- bridge to Celo using LI.FI-backed execution
- retry top-up bridging when additional source-chain USDC exists
- continue into the final Celo send when the requested amount is truly reachable

### 5. Final reporting
Delta Rail reports:
- amount sent
- gas paid
- bridge fees when applicable
- bridge transaction hashes when applicable
- final Celo tx hash when applicable
- success/failure based on actual completed process state

## Important constraints
- Delta Rail is intentionally narrow and not a universal wallet agent
- It currently focuses on:
  - USDC only
  - Celo final settlement
  - ENS recipient resolution
  - cross-chain sourcing for Celo settlement
- Reliability is strongest on tested direct-send flows and improving on bridge-then-send flows

## Execution model
Delta Rail uses its own local session wallet for execution.

Session wallet env vars:
- `DELTA_RAIL_SESSION_PRIVATE_KEY`
- `DELTA_RAIL_SESSION_ADDRESS`

## Main scripts
- `npm run balances` — inspect balances across tracked chains
- `npm run query -- "how much usdc do i have"` — balance query demo
- `npm run funding -- 5` — bridge planning demo
- `npm run bridge -- <fromChainId> <amount>` — execute a bridge to Celo
- `npm run execute -- <recipient> <amount>` — direct Celo USDC transfer
- `npm run send -- <recipient> <amount>` — full send flow with direct-send vs bridge-then-send orchestration

## Example commands
- `npm run send -- test.merkim.eth 0.7`
- `npm run send -- test.merkim.eth 2`
- `npm run balances`

## Telegram interface
Where relevant, judges and testers can also try Delta Rail through:
- `@delta_open_claw_bot`

## Best track fit
- Best Agent on Celo
- Agents With Receipts — ERC-8004
- ENS / naming-resolution-aligned angle
