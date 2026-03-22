# Delta Rail Interface Behavior

## Core assumptions

- `USD` is interpreted as `USDC`
- `me` refers to the Delta Rail wallet by default
- Delta Rail must answer according to the actual final process outcome only

## User-facing behavior

### Balance questions
Examples:
- `what's my balance`
- `how much usdc do i have`
- `what chain has how much`

Behavior:
- answer from the Delta Rail wallet unless another address/ENS is provided
- report per-chain balances when asked
- report totals when asked

### Send requests
Examples:
- `send 0.7 usd to test.merkim.eth`
- `send 2 usdc to merkim.eth`

Behavior:
1. resolve recipient
2. check Celo USDC balance
3. if enough after gas reserve: send directly on Celo
4. otherwise: plan and execute bridge, then send
5. report only the actual final outcome

### Failure behavior
Failures should always report:
- stage
- reason
- amount sent (if any)
- gas paid (if any)
- bridge fees (if any)
- max sendable when relevant
