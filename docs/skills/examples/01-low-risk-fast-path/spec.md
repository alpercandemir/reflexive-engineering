---
change_id: fix-public-cancel-doc-param
title: Fix parameter name in external cancellation API reference
readiness: READY
risk_tier: Low
approval_status: not_required
approved_by: none
approved_at: none
base_revision: 49a24ec
owner: @orders-oncall
---

# Change Specification: Fix parameter name in external cancellation API reference

## Problem & Business Intent

External API reference page `docs/public/api-orders.md` documents the cancellation query field as `orderId` instead of the actual route parameter `order_id`, causing customer integration errors.

## Observable Outcomes

1. `docs/public/api-orders.md` documents `order_id` accurately with matching sample curl request.

## Acceptance Criteria

1. Parameter name and example snippet under `docs/public/api-orders.md` use `order_id`.
2. Repository link/doc check passes with zero broken links and zero changes outside `docs/public/`.

## Domain Invariants

- No application code, contracts, `AGENTS.md`, or agent-routed docs (`docs/architecture.md`, `docs/domain.md`, `docs/conventions.md`) are modified.

## Scope & Non-Goals

### In Scope
- `docs/public/api-orders.md`

### Non-Goals
- Do not change HTTP handler routes, OpenAPI contract schemas, or agent-routed docs.

## Relevant Modules & Contracts

- `docs/public/api-orders.md` — External user-facing API documentation (outside agent instruction routing).

## Decisions & Assumptions

- **DEC-001 (Fast path):** Invoked directly via `reflexive-execute` fast path because the change is unambiguous, strictly inside the allowlisted external docs path, and trivially reversible.

## Execution Boundaries

- **Authorized paths:** `docs/public/api-orders.md`
- **Protected paths:** `.github/`, `tests/protected/`, `contracts/`, `AGENTS.md`, `docs/architecture.md`, `docs/domain.md`, `docs/conventions.md`
- **Retry budget:** 2

## Implementation Plan

1. Update `orderId` to `order_id` in `docs/public/api-orders.md` and run local verification.

## Verification Strategy

- **Local implementation checks:** `make verify` (or repo docs/link check)
- **Protected verification:** CI path-allowlist check confirming only `docs/public/` changed
- **Independent evaluation:** Not required for allowlisted `Low`-risk external doc typo
- **Human approval:** Not required under standing CI path-allowlist policy
- **Production validation:** Not applicable

## Rollout & Recovery Considerations

Not applicable (standard static doc merge and revert).

## Gaps (Blockers, Warnings, Info)

None.
