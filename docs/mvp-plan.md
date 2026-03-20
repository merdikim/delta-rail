# Delta Rail MVP Plan

## Demo goal

Show a working end-to-end flow for:
- `send 50 USDC to vitalik.eth`

## MVP scope

### In scope
- parse transfer intent
- normalize recipient / asset / amount / chain
- enforce local policy rules
- produce execution preview
- support approval-needed state
- generate receipt object

### Out of scope for first pass
- full multi-chain routing
- complex DeFi actions
- production auth
- polished frontend

## Milestones

### Milestone 1 — contracts and stubs
- define TypeScript types
- create module interfaces
- build happy-path fixture tests

### Milestone 2 — local preview demo
- simple CLI or API endpoint
- parser handles common transfer phrases
- policy engine returns clear decisions
- receipt generator works for mock execution

### Milestone 3 — real chain integration
- ENS resolution
- token metadata lookup
- viem client setup
- transaction execution path

### Milestone 4 — submission polish
- demo script
- architecture diagram
- conversation log
- README with real examples

## Suggested demo script

1. User asks to send a safe amount to an allowed recipient
2. Guardrail previews the transaction
3. Guardrail executes or marks it approved
4. Guardrail returns a receipt
5. User tries a disallowed or high-risk request
6. Guardrail blocks it and explains why
