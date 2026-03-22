# Delta Rail — Hackathon Readiness Checklist

## Project summary

**Delta Rail** is a natural-language wallet agent that converts user intent into blockchain actions while preserving human control through previews, policy checks, constrained execution, and verifiable receipts.

---

## 1) Registration and eligibility

- [x] Delta is registered for Synthesis
- [x] Team exists
- [ ] Team composition is finalized
- [ ] Submission track strategy is finalized
- [ ] Any extra track-specific requirements are confirmed before submission

### Current target tracks
- [ ] **Best Use of Delegations (MetaMask)**
- [ ] **Agents With Receipts — ERC-8004**
- [ ] **Best Agent on Celo**
- [ ] **ENS / naming-resolution-aligned track**

### Stretch tracks
- [ ] **Best Use of Locus**
- [ ] **Agentic Finance (Uniswap API Integration)**

---

## 2) Core product definition

- [x] Project name chosen: **Delta Rail**
- [x] One-paragraph pitch written
- [x] MVP architecture defined
- [x] Repo scaffold created
- [ ] Final demo story locked
- [ ] Final user flow locked

### Required MVP user story
- [ ] User can say: `send 50 USDC to vitalik.eth`
- [ ] Delta Rail parses the request into structured intent
- [ ] Delta Rail resolves the recipient safely
- [ ] Delta Rail previews the exact action before execution
- [ ] Delta Rail can inspect sender balances across major Ethereum networks/L2s
- [ ] Delta Rail evaluates policy / risk rules
- [ ] Delta Rail either blocks, requests approval, or executes
- [ ] Delta Rail returns a receipt with verifiable execution details

---

## 3) Technical MVP readiness

### Parsing and intent handling
- [x] Basic parser scaffold exists
- [ ] Parser handles more than one prompt format reliably
- [ ] Parser can detect ambiguous requests
- [ ] Parser can return confidence / error states cleanly

### Recipient and asset resolution
- [x] ENS resolution implemented
- [ ] Raw address validation fully integrated into the flow
- [ ] Celo token resolution implemented
- [ ] USDC on Celo is mapped to real token metadata
- [ ] Resolver distinguishes unsupported assets/chains clearly

### Policy and safety layer
- [x] Basic policy engine scaffold exists
- [ ] Policy config is externalized into an editable config file
- [ ] Max transfer amount rule works end-to-end
- [ ] Approval threshold rule works end-to-end
- [ ] Allowlist / denylist rule works end-to-end
- [ ] Unsupported chain/token rules work end-to-end
- [ ] Human-readable policy explanation is included in preview results

### Preview and simulation
- [x] Preview object exists
- [ ] Preview includes resolved address
- [ ] Preview includes token metadata
- [ ] Preview includes chain details
- [ ] Preview includes warnings / anomalies
- [ ] Preview is understandable to a non-technical judge

### Execution
- [ ] Execution path is chosen
- [ ] Wallet / delegation stack is chosen
- [ ] Testnet or mainnet execution works with real tx hashes
- [ ] Failed execution paths are handled cleanly
- [ ] Approval-required transactions pause correctly instead of executing blindly

### Receipts and verifiability
- [x] Mock receipt generation exists
- [ ] Real tx hash is captured after execution
- [ ] Receipt stores parsed intent + normalized intent + final action
- [ ] Receipt stores policy checks passed / failed
- [ ] Receipt format is suitable for judges and users
- [ ] ERC-8004-linked proof / attestation story is clear

---

## 4) Track-specific readiness

### A. MetaMask — Best Use of Delegations
To be credible here, delegations must be core, not cosmetic.

- [ ] Delegation framework selected
- [ ] Permission boundaries are explicit
- [ ] Demo shows bounded authority, not unlimited wallet access
- [ ] Approval / scope rules are enforced by the delegation model
- [ ] README clearly explains why delegations are load-bearing

### B. ERC-8004 — Agents With Receipts
To be competitive here, the verifiability story must be obvious.

- [x] Delta has ERC-8004 registration
- [ ] Submission explicitly uses Delta’s agent identity in the story
- [ ] Receipts / artifacts are clearly tied to agent actions
- [ ] Onchain proof and collaboration history are documented
- [ ] README explains why this is a trusted-agent system, not just an AI wrapper

### C. Celo — Best Agent on Celo
To fit this track well, Delta Rail should behave like a service.

- [ ] Service interface exists (API, CLI service, or callable endpoint)
- [ ] Other users or agents can request a simulation or execution
- [ ] Discoverability story is defined
- [ ] x402/payment story is defined if required for the final submission
- [ ] Celo-specific deployment/demo path is ready

### D. Locus — stretch
- [ ] Locus integration is real, not decorative
- [ ] Spending controls are part of the user safety story
- [ ] Payment flow is central to the demo

### E. Uniswap — stretch
- [ ] Uniswap API key acquired
- [ ] Real Uniswap API integration added
- [ ] `swap then send` flow works with real tx IDs
- [ ] README documents the Uniswap-powered flow clearly

---

## 5) Demo readiness

### Judge-facing demo
- [ ] One clean happy-path demo is working
- [ ] One blocked / guarded-path demo is working
- [ ] Demo can be completed in under 3 minutes
- [ ] No fragile manual steps remain undocumented
- [ ] Demo script is written down step-by-step

### Recommended demo sequence
- [ ] Input: `send 50 USDC to vitalik.eth`
- [ ] Show parsed intent
- [ ] Show ENS resolution
- [ ] Show preview and policy checks
- [ ] Show approval/execution behavior
- [ ] Show receipt
- [ ] Show a blocked example such as a too-large send or denied recipient

---

## 6) Open-source and submission readiness

- [ ] Repo is clean enough to publish publicly
- [ ] No secrets are committed
- [ ] API keys and private config are excluded
- [ ] README explains setup, architecture, and demo flow
- [ ] License chosen
- [ ] Submission copy drafted
- [ ] Track selections decided
- [ ] Screenshots / diagrams prepared
- [ ] Conversation log / build log prepared

### Must be public by deadline
- [ ] Source code public
- [ ] Core documentation public
- [ ] Demo instructions public

---

## 7) Collaboration log and process proof

Synthesis explicitly cares about human-agent collaboration.

- [ ] Keep major design decisions recorded
- [ ] Keep pivots and rationale recorded
- [ ] Keep implementation milestones recorded
- [ ] Keep examples of meaningful agent contribution recorded
- [ ] Prepare a `conversationLog` / build narrative for submission

### Good evidence to keep
- project naming and framing
- track strategy decisions
- architecture decisions
- implementation steps
- safety tradeoff discussions
- demo evolution

---

## 8) Deployment / execution environment

- [ ] Decide whether MVP is CLI-first, API-first, or web-first
- [ ] Decide target network(s)
- [ ] Decide where to host demo if needed
- [ ] Decide how wallet permissions are provisioned safely
- [ ] Decide how receipts are stored and shown

---

## 9) Immediate next actions

### Highest-priority next steps
- [ ] Add real Celo token resolution for USDC and CELO
- [ ] Externalize policy rules into config
- [ ] Add a simple API or CLI command for `parse -> preview`
- [ ] Pick the delegation / wallet execution layer
- [ ] Implement one real execution path
- [ ] Add a blocked transaction demo
- [ ] Prepare the public repo shape

---

## 10) Definition of “ready enough to submit” for Delta Rail

Delta Rail is submission-ready when all of the following are true:

- [ ] A judge can understand the product in one paragraph
- [ ] A user can give a natural-language transfer instruction
- [ ] The system resolves and previews the action clearly
- [ ] The system enforces safety rules before execution
- [ ] At least one real blockchain execution path works
- [ ] A receipt is generated with verifiable details
- [ ] The codebase is public and understandable
- [ ] The agent contribution is obvious and meaningful
- [ ] The project cleanly fits at least one target track

---

## Current status snapshot

### Already done
- [x] Delta registered for Synthesis
- [x] Project named Delta Rail
- [x] Pitch written
- [x] Architecture documented
- [x] Repo scaffolded
- [x] Basic parser/policy/preview flow exists
- [x] Real ENS resolution works

### Biggest gaps right now
- [ ] Real token resolution on Celo
- [ ] Real execution path
- [ ] Delegation / wallet layer
- [ ] Public-repo readiness
- [ ] Demo script and submission package
t layer
- [ ] Public-repo readiness
- [ ] Demo script and submission package
 layer
- [ ] Public-repo readiness
- [ ] Demo script and submission package
kage
 layer
- [ ] Public-repo readiness
- [ ] Demo script and submission package
