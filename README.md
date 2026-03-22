# Delta Rail

Delta Rail is a natural-language wallet agent with hard safety rails.

It turns requests like:
- `send 50 USDC to vitalik.eth`
- `swap 200 USDC to ETH and send it to 0x...`

into a structured execution flow:
1. parse intent
2. resolve recipient / asset / chain
3. run policy checks
4. simulate / preview
5. check balances and funding paths
6. execute through the chosen wallet flow
7. return a receipt

## Why

Most agentic transaction demos optimize for autonomy. Delta Rail optimizes for **trust**.

The goal is to let humans use natural language for blockchain actions without giving up:
- safety
- control
- auditability
- verifiable execution

## Target tracks

- Agents With Receipts — ERC-8004
- Best Agent on Celo

## MVP

The MVP focuses on one narrow, real flow:
- user asks to send a token
- system parses the request
- system previews exact execution
- system checks balances / bridge path if needed
- execution returns a receipt

## Repo structure

- `docs/architecture.md` — system design
- `docs/mvp-plan.md` — implementation phases and demo plan
- `src/types.ts` — shared contracts
- `src/parser/` — natural language -> structured intent
- `src/resolver/` — ENS, token, chain normalization
- `src/policy/` — safety rules and approval decisions
- `src/simulator/` — preview generation
- `src/executor/` — real Celo USDC transaction execution
- `src/receipt/` — receipt creation and storage
- `src/balance/` — cross-chain native + ERC-20 balance checks
- `src/bridge/` — live bridge quote lookup and LI.FI-backed bridge execution

## Current capabilities

- parse simple transfer intents
- understand simple balance questions like `how much usdt do i have`
- resolve ENS recipients
- preview policy decisions
- check native balances for a placeholder sender across major Ethereum networks/L2s
- check tracked ERC-20 balances for USDC across major Ethereum L2s and Celo
- produce a funding plan that bridges USDC to Celo when Celo is short
- fetch a live bridge quote through a public aggregator fallback, with partner-provider preference hooks
- execute a LI.FI-backed USDC bridge to Celo from the Delta Rail wallet
- execute Celo USDC transfers with gas fees paid in USDC via Celo fee abstraction
- return a final report including amount sent, gas fee total, and bridging fees when applicable
- when bridging is required, request enough USDC to cover the target amount plus estimated bridge fees
- after bridging, re-check the actual Celo USDC balance before attempting the final send

## Session account env

Delta Rail currently loads its local agent session account from `.env` using:

- `DELTA_RAIL_SESSION_PRIVATE_KEY`
- `DELTA_RAIL_SESSION_ADDRESS`

## Scripts

- `npm run demo` — parser + preview demo
- `npm run balances` — cross-chain native + tracked ERC-20 balance snapshot for the placeholder sender address
- `npm run query -- "how much usdc do i have"` — simple natural-language balance query demo
- `npm run funding -- 5` — plan how to source and bridge enough USDC to Celo, with a recommended source route
- `npm run bridge -- <fromChainId> <amount>` — execute a real LI.FI-backed USDC bridge to Celo from the Delta Rail wallet
- `npm run execute -- <recipient> <amount>` — execute a real USDC transfer on Celo signed by the Delta Rail wallet
- `npm run send -- <recipient> <amount>` — auto-bridge if needed, then continue into the final Celo USDC send in one flow

## Status

Scaffolded and growing. Core implementation next.
