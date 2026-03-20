# Delta Rail — Priority-Ranked Execution Plan

## Goal

Ship the smallest version of **Delta Rail** that is still clearly competitive in Synthesis:
- real natural-language transaction flow
- real safety / policy layer
- real chain interaction
- real receipt / proof story
- clean enough to demo and publish

The guiding rule: **optimize for a believable end-to-end demo, not architectural perfection**.

---

## Priority 0 — Lock the target

### Objective
Avoid building sideways.

### Decisions to make immediately
- Choose the **primary target track**
- Choose the **MVP interface**
- Choose the **execution stack**

### Recommendation
- **Primary track:** Best Use of Delegations (MetaMask)
- **Secondary track:** Agents With Receipts — ERC-8004
- **Tertiary angle:** Best Agent on Celo

### Product shape recommendation
- **MVP interface:** CLI or tiny API first
- **Reason:** faster to finish, easier to demo, less UI drag

### Output of this phase
- one-sentence scope lock
- no more architecture churn

### Success condition
You can say:
> Delta Rail is a CLI/API wallet agent that parses a natural-language transfer request, resolves the recipient, checks policy constraints, previews the action, and executes through constrained permissions with a receipt.

---

## Priority 1 — Make the happy path real

### Objective
Get one real end-to-end flow working.

### Required path
`send 50 USDC to vitalik.eth`

### Must work for this phase
- parse intent
- resolve ENS
- resolve token metadata on Celo
- produce preview
- evaluate policy
- execute or prepare execution
- return receipt

### Concrete tasks
1. Add **real token resolution on Celo**
   - USDC address
   - ETH/native handling
   - decimals / symbol normalization
2. Add a **real policy config file**
   - max amount
   - allowed assets
   - allowed chains
   - approval threshold
3. Build a **single command or endpoint**
   - input: raw prompt
   - output: intent + preview + policy + execution result / pending approval
4. Replace mock receipt with a **real receipt object** shape
5. Add proper error responses for:
   - unknown asset
   - unresolved ENS
   - disallowed asset
   - amount too high

### Why this comes first
Without one real flow, everything else is presentation.

### Success condition
A judge can watch a single command/API call and understand the product immediately.

---

## Priority 2 — Make the guardrails convincing

### Objective
Prove that Delta Rail is about **controlled execution**, not just AI magic.

### Must-have guardrail behaviors
- allowed transfer succeeds
- too-large transfer is blocked or marked approval-required
- disallowed token is blocked
- bad or unresolved recipient is blocked

### Concrete tasks
1. Add **editable policy file** (`config/policy.json` or similar)
2. Add **human-readable policy explanation** to output
3. Add **blocked demo cases**:
   - `send 5000 USDC to vitalik.eth`
   - `send 50 DOGE to vitalik.eth`
   - `send 50 USDC to not-a-real-name.eth`
4. Add structured warning fields
5. Make preview output non-ugly and judge-readable

### Why this matters
Your edge is not “AI can send money.”
Your edge is “AI can send money **without removing user control**.”

### Success condition
The blocked path is almost as impressive as the successful path.

---

## Priority 3 — Add the real execution layer

### Objective
Move from mock/demo logic to actual chain execution.

### Concrete tasks
1. Pick wallet execution path
   - MetaMask Delegation Framework if feasible fast
   - otherwise a constrained signer path for MVP, with honest docs
2. Integrate real viem client for Celo
3. Build transfer execution for one supported asset first
4. Capture:
   - tx hash
   - chain
   - normalized params
   - timestamps
5. Handle execution failures clearly

### Recommendation
Do **one asset + one chain + one action** well before adding more scope.

Best first target:
- Celo
- USDC
- transfer only

### Success condition
Delta Rail produces at least one real transaction or a truthful constrained execution path that is demoable and understandable.

---

## Priority 4 — Align with the prize story

### Objective
Make sure the technical implementation maps cleanly to the track judges’ criteria.

### For MetaMask Delegations
- permissions must be central
- explain exactly what is delegated and what is not
- show a bounded rule like:
  - max amount
  - approved asset
  - approved chain
  - approval threshold

### For ERC-8004
- tie Delta’s identity to the project story
- log receipts and actions clearly
- explain what was done by the agent vs the human

### For Celo
- shape Delta Rail as a callable service
- even a minimal API can support this narrative

### Concrete tasks
1. Add a **track-fit section** to README
2. Add receipt/logging format that highlights agent identity and verifiability
3. If possible, expose a tiny local HTTP endpoint in addition to CLI

### Success condition
You can explain in 30 seconds why Delta Rail belongs in each chosen track.

---

## Priority 5 — Submission polish

### Objective
Turn a working prototype into a submission judges can actually score well.

### Concrete tasks
1. Clean the public repo
   - no secrets
   - clear setup
   - clear architecture
2. Write a **tight README** with:
   - what it is
   - why it matters
   - how to run it
   - demo examples
   - track alignment
3. Write a **demo script**
4. Prepare screenshots / terminal captures
5. Prepare collaboration narrative / conversation log
6. Make sure the code is public before deadline

### Success condition
Someone unfamiliar with the project can clone it, understand it, and run the demo.

---

## Recommended order of work

### Build order
1. **Cross-chain sender balance visibility**
2. **Real token resolution on Celo**
3. **External policy config**
4. **Single CLI/API happy path**
5. **Blocked-path demos**
6. **Real execution path**
7. **Receipt/logging upgrade**
8. **README + demo script + repo cleanup**
9. **Track-specific polish**

---

## What not to do yet

Avoid these until the core flow works:
- fancy frontend
- multi-chain support
- too many actions beyond transfer
- overdesigned storage
- broad plugin architecture
- stretch integrations before core demo works

If the core flow is weak, extra features won’t save it.

---

## 48-hour practical plan

### Block 1
- Add Celo token resolver
- Add config-driven policy rules
- Clean preview output

### Block 2
- Add CLI/API command for prompt -> preview
- Add blocked-path examples
- Improve receipt structure

### Block 3
- Implement real execution path
- Capture tx data
- Write demo script from what actually works

### Block 4
- Clean repo
- tighten README
- prepare submission assets

---

## Definition of success

Delta Rail is in good hackathon shape when:
- one happy-path transfer works cleanly
- one blocked-path transfer proves the safety rails matter
- receipts are clear and verifiable
- the code is public and understandable
- the demo is short, real, and repeatable
- the project clearly fits MetaMask Delegations + ERC-8004

---

## Immediate next recommended task

**Build cross-chain sender balance visibility and real Celo token resolution next.**

Reason:
- ENS resolution already works
- token resolution is the next missing piece in the real preview path
- it keeps us on the critical path toward execution
cution
it keeps us on the critical path toward execution
xecution
cution
it keeps us on the critical path toward execution
cution
it keeps us on the critical path toward execution
cution
it keeps us on the critical path toward execution
