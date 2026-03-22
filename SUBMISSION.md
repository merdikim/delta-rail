# Delta Rail — Synthesis Submission Draft

## Project name
Delta Rail

## One-line description
A natural-language USDC payment agent that finds funds across chains, bridges to Celo when needed, and settles stablecoin transfers with transparent cost reporting.

## Problem
Sending stablecoins across chains is still too fragmented. Users often know what they want to do — for example, “send 2 dollars to test.merkim.eth” — but they do not know where their funds sit, whether they have enough on the destination chain, what bridge path to use, or how much the total cost will be. Manual bridging and settlement are error-prone and tedious.

## Solution
Delta Rail turns natural-language payment intent into an executable cross-chain payment flow. It resolves ENS recipients, checks USDC balances across chains, decides whether a direct send on Celo is possible, bridges to Celo when needed, and then completes the final Celo USDC transfer. It also reports the actual amount sent, gas paid, and bridge fees based on the real process outcome.

## Why this is agentic
Delta Rail is not a simple form or router wrapper. It performs multi-step reasoning over:
- user intent
- ENS resolution
- current balances across chains
- whether direct settlement is possible
- which source chain should fund the shortfall
- whether bridging succeeded
- whether the final send is actually safe to execute
- final cost reporting after execution

## Why Celo
Celo is the final settlement rail for Delta Rail because it is a practical stablecoin environment with low-cost execution and fee abstraction. Delta Rail uses Celo to make the final payment leg simple and predictable, while sourcing liquidity from other chains when necessary.

## Current supported scope
- Asset: USDC
- Recipient naming: ENS (`.eth`)
- Settlement chain: Celo
- Source chain discovery: Ethereum, Optimism, Arbitrum, Base, Polygon, Celo
- Bridge execution: LI.FI-backed bridge execution to Celo
- Final send: real USDC transfer on Celo
- Gas on Celo: paid in USDC via fee abstraction

## User flow
1. User gives a natural-language command like `send 2 usd to test.merkim.eth`
2. Delta Rail interprets `usd` as `USDC`
3. Delta Rail resolves the ENS name
4. Delta Rail checks current USDC balances across tracked chains
5. If enough USDC already exists on Celo, Delta Rail sends directly
6. If not, Delta Rail selects a source chain, bridges the shortfall to Celo, and then completes the final send
7. Delta Rail returns the actual final result with fees and transaction hashes

## What was built
- intent parsing for simple payment and balance requests
- ENS resolution
- cross-chain USDC balance checks
- bridge planning with live quote support
- LI.FI-backed bridge execution to Celo
- direct USDC transfer execution on Celo
- Celo fee abstraction using USDC for gas
- final execution reports with amount sent, gas paid, and bridge fees

## Demo story
Delta Rail demonstrates that a crypto agent can take a plain-English payment request, reason about where the funds are, source them across chains, settle on Celo, and report the exact outcome. The focus is not blind autonomy, but transparent multi-step execution.

## Suggested demo commands
- `npm run balances`
- `npm run send -- test.merkim.eth 0.7`
- `npm run bridge -- 8453 0.5`
- `npm run send -- test.merkim.eth 2`

## Live interface
Where relevant, Delta Rail can also be tried through Telegram at:
- `@delta_open_claw_bot`

## Notable implementation details
- `USD` is interpreted as `USDC`
- `me` refers to the Delta Rail wallet by default in the interface layer
- direct-send decisions use headroom rules so Delta Rail does not overspend the settlement balance
- bridge decisions are based on fresh balances and live bridge route data
- all user-facing answers are intended to follow the actual final process outcome

## Realism and limits
Delta Rail is real and functional, but still intentionally narrow:
- it focuses on USDC only
- it focuses on Celo as the destination chain
- it is strongest on the tested direct-send and bridge-to-Celo flows
- it is not yet a general-purpose wallet agent for every token and chain

## Track fit
- Best Agent on Celo
- Agents With Receipts — ERC-8004
- ENS / naming-resolution-aligned angle

## Open source repo
https://github.com/merdikim/delta-rail
