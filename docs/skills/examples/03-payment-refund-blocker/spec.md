---
change_id: partial-refund-fee-allocation
title: Support partial refund with shipping and promo discount allocation
readiness: BLOCKED
risk_tier: High
approval_status: pending
approved_by: none
approved_at: none
base_revision: 1721612
owner: @payments-lead
---

# Change Specification: Support partial refund with shipping and promo discount allocation

## Problem & Business Intent

Support agents need to issue partial refunds on multi-item orders that include flat shipping fees and percentage promotional discounts. Today `CreatePartialRefund` only accepts an explicit total minor-unit amount without allocating rounding remainders or shipping refunds.

## Observable Outcomes

1. Support agents can refund specific line items on a captured order with exact integer minor-unit totals and zero over-refund risk. *(Blocked pending finance/product rules on rounding and shipping.)*

## Acceptance Criteria

1. Cumulative partial refunds for an order never exceed `captured_amount_minor`.
2. Concurrent `CancelOrder` and `CreatePartialRefund` requests serialize cleanly so only one path succeeds or total refunds remain within the captured ceiling.
3. Exact rounding remainder and shipping refund rules match agreed business policy (`GAP-001`, `GAP-002`).

## Domain Invariants

- Sum of all non-failed refunds for an order must be `<= captured_amount_minor`.
- All currency arithmetic uses `int64` minor units (no `float32`/`float64`).
- At most one external provider transfer per unique refund attempt ID across retries and worker crashes.

## Scope & Non-Goals

### In Scope
- `internal/payments/` refund amount calculation and validation.
- `contracts/partial-refund/` schema (requires Code Owner review if extended).

### Non-Goals
- Do not change full-order cancellation eligibility in `internal/orders/`.

## Relevant Modules & Contracts

- `internal/payments/refunds.go` — Partial refund ceiling and ledger persistence.
- `contracts/refund-request/` — Existing refund instruction schema.
- `tests/protected/refund_ceiling_test.go` — Durable monetary invariant suite.

## Decisions & Assumptions

- Refused to guess business rounding or shipping refund rules during `reflexive-init` because wrong monetary assumptions create irreversible external transfers.

## Execution Boundaries

- **Authorized paths:** `internal/payments/`, `tests/unit/`, `tests/integration/`
- **Protected paths:** `tests/protected/`, `contracts/`, `db/migrations/`, `AGENTS.md`
- **Retry budget:** 3

## Implementation Plan

- Blocked until `GAP-001` and `GAP-002` are settled and `@payments-lead` explicitly approves `spec.md`.

## Verification Strategy

- **Local implementation checks:** `make verify` (including `-race` and no-float AST check)
- **Protected verification:** `Verify against main baseline` CI job on `tests/protected/`
- **Independent evaluation:** Fresh-context verifier pass with builder summary withheld
- **Human approval:** Explicit spec approval + PR Code Owner approval by `@payments-lead`
- **Production validation:** Feature-flagged 20-order internal cohort with zero over-refund or mismatch alerts

## Rollout & Recovery Considerations

- **Merge strategy:** Inactive behind feature flag `PARTIAL_LINE_ITEM_REFUNDS=off`.
- **Pilot & pause criteria:** Pause immediately on any ledger vs. provider transfer amount mismatch or cumulative refund exceeding captured amount.
- **Reconciliation / recovery:** Payments ops reconciles any over-refunded transfer manually via provider dashboard and ledger adjustment entry.

## Gaps (Blockers, Warnings, Info)

| ID | Classification | Status | Description | Impact | Proposed Resolution / Assumption | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| GAP-001 | BLOCKER | OPEN | Rounding rule for pro-rata promo discount remainder (e.g., 10% off 3 items totaling 1001 minor units) is unspecified. | Guessing round-half-up vs. floor vs. attach-remainder-to-last-item can cause 1-cent over-refunds or customer under-refunds on final item. | Require finance/product owner decision: (A, recommended) Floor each item and allocate remaining minor units deterministically to the final refunded item so sum equals exact captured amount, or (B) Round half-even per item with strict captured ceiling clamp. | `internal/payments/refunds.go` enforces `int64` minor units only |
| GAP-002 | BLOCKER | OPEN | Whether shipping fee is refunded proportionally, only when all items are refunded, or only via explicit support flag. | Directly changes external money moved to customer bank accounts. | Require product/finance decision: (A, recommended) Non-refundable by default unless support sets explicit `include_shipping: true` on full-line-item refund, or (B) Auto-refund shipping once last item is refunded. | `docs/domain.md` does not define shipping refund policy |
