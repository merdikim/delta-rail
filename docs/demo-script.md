# Delta Rail Demo Script

## Demo 1 — Check balances

Command:
- `npm run balances`

What to highlight:
- Delta Rail can inspect USDC across tracked chains
- Celo is the settlement chain
- Polygon/Base can be bridge sources

## Demo 2 — Direct Celo send

Use when Celo already holds enough USDC.

Command:
- `npm run send -- test.merkim.eth 0.7`

Expected result:
- route: `direct_celo`
- amount sent
- gas paid in USDC
- tx hash returned

## Demo 3 — Bridge then send

Use when Celo is short but another tracked chain has enough USDC.

Command:
- `npm run send -- test.merkim.eth 2`

Expected result:
- route: `bridge_then_celo`
- bridge summary
- bridge fees
- final send receipt

## Demo 4 — Clean failure

Use when the requested amount exceeds max sendable after gas reserve or there is no usable bridge source.

Command:
- `npm run send -- test.merkim.eth 100`

Expected result:
- status: `failed`
- clear stage + reason
- max sendable now returned when available

## Key talking points

- Delta Rail turns natural-language payment intent into an execution plan.
- It checks balances across chains, selects funding paths, and settles on Celo.
- It uses Celo fee abstraction so gas is paid in USDC.
- It returns final cost reporting: amount sent, gas, and bridge fees when applicable.
- It can also be tried through Telegram via `@delta_open_claw_bot`.
