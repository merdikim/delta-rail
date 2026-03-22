# Delta Rail Build Story

## Initial concept
Delta Rail began as a natural-language wallet agent idea focused on turning plain-English payment requests into safe blockchain actions.

## Key design decisions

### 1. Narrow the scope to USDC
Instead of pretending to support all tokens, Delta Rail narrowed to USDC-first behavior. This made the payment flow easier to reason about and easier to demonstrate.

### 2. Make Celo the settlement chain
Rather than attempting universal chain execution, Delta Rail uses Celo as the final settlement rail. This gave the project a concrete center and leveraged Celo's stablecoin-friendly UX.

### 3. Treat ENS as part of the interface
Rather than forcing raw addresses, Delta Rail resolves ENS names so the interaction feels like a real user product.

### 4. Separate direct send from bridge-then-send
The project evolved from simple balance checks into two execution paths:
- direct Celo send when funds are already available
- bridge to Celo first, then send

### 5. Report the real outcome, not the intended path
A major product lesson was that planned outcomes and actual execution outcomes can diverge. Delta Rail now aims to report only what really happened after the process completes.

## Major implementation milestones
- added ENS resolution
- added cross-chain balance checks
- added bridge planning and live quotes
- added direct Celo execution
- added LI.FI-backed bridge execution
- added fee reporting and cost summaries
- improved branch selection using fresh balances
- improved send-capacity logic and headroom

## What Delta Rail demonstrates
Delta Rail demonstrates that an agent can coordinate cross-chain stablecoin payments without forcing the user to manually reason about liquidity placement, bridging, or settlement.
