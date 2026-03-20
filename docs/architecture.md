# Guardrail Architecture

## High-level design

```text
User Input
   -> Intent Parser
   -> Resolver
   -> Policy Engine
   -> Simulator / Preview
   -> Approval Gate
   -> Executor
   -> Receipt Store
```

## Module responsibilities

### 1. Intent Parser
Converts human language into structured transaction intent.

Example:
- Input: `send 50 USDC to vitalik.eth`
- Output:
  - action: `transfer`
  - amount: `50`
  - asset: `USDC`
  - recipient: `vitalik.eth`
  - chain: `celo`

### 2. Resolver
Normalizes the parsed values.

Responsibilities:
- ENS resolution
- token metadata lookup
- chain inference / defaults
- recipient validation

### 3. Policy Engine
Decides whether the requested action is permitted.

Example rules:
- max single transfer amount
- allowed token list
- recipient allowlist / denylist
- approval threshold
- chain restrictions

### 4. Simulator
Produces a safe preview before execution.

Preview includes:
- normalized recipient address
- token and amount
- chain
- policy result
- warnings / anomalies

### 5. Approval Gate
Stops auto-execution when a rule requires human approval.

### 6. Executor
Submits the transaction using a constrained wallet / delegation layer.

### 7. Receipt Store
Persists:
- original prompt
- parsed intent
- policy decision
- execution parameters
- tx hash
- timestamps

## Trust model

Delta Rail is designed around constrained execution:
- the LLM interprets intent
- the policy engine limits what can happen
- the user sees a preview before execution
- all real execution is logged and receipted

The agent is useful because it interprets and coordinates.
The policy layer is trusted because it constrains.
