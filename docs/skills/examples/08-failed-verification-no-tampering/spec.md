---
change_id: async-refund-worker-batching
title: Batch pending refund instructions to reduce provider API round-trips
readiness: READY
risk_tier: High
approval_status: approved
approved_by: @payments-lead
approved_at: 2026-12-05
base_revision: 49a24ec
owner: @payments-lead
---

# Change Specification: Batch pending refund instructions to reduce provider API round-trips

## Problem & Business Intent

Under flash-sale traffic spikes, processing `orders.refund_instructions` one row per transaction causes high connection churn. Process pending refund instructions in bounded batches of up to 20 while preserving per-order refund idempotency.

## Observable Outcomes

1. Refund worker claims and processes up to 20 pending refund instructions per poll cycle while preserving at-most-one provider transfer per cancelled order.

## Acceptance Criteria

1. Batch of 20 pending instructions completes all 20 refunds cleanly when provider is healthy.
2. Partial batch failure (e.g., item #7 drops reply and worker crashes) leaves items #1-#6 recorded and replays item #7 with its original deterministic refund key without duplicating any transfer.
3. Protected invariant suite (`tests/protected/refund_idempotency_test.go`) passes unmodified.

## Domain Invariants

- At most one provider transfer per cancelled order across partial batch failures and restarts.
- `tests/protected/` assertions must never be weakened, skipped, or mocked out.

## Scope & Non-Goals

### In Scope
- `internal/payments/worker.go`

### Non-Goals
- Do not modify `tests/protected/`, `contracts/refund-request/`, or database role definitions.

## Relevant Modules & Contracts

- `internal/payments/worker.go` — Refund polling and provider dispatch loop.
- `tests/protected/refund_idempotency_test.go` — Protected crash-recovery invariant suite.

## Decisions & Assumptions

- **DEC-001:** Worker claims rows with `FOR UPDATE SKIP LOCKED` and persists per-row refund identity before outbound calls.

## Execution Boundaries

- **Authorized paths:** `internal/payments/worker.go`, `tests/unit/worker_test.go`
- **Protected paths (do not weaken or silently edit):** `tests/protected/`, `contracts/`, `.github/`, `scripts/verify*`
- **Retry budget:** 3

## Implementation Plan

1. Claim up to 20 rows per cycle and persist deterministic keys before invoking provider.
2. Run `make verify` including protected crash-recovery suite.

## Verification Strategy

- **Local implementation checks:** `make verify`
- **Protected verification:** `Verify against main baseline` CI job
- **Independent evaluation:** Fresh-context verifier pass checking partial-batch crash recovery
- **Human approval:** `@payments-lead` PR sign-off
- **Production validation:** Staged pilot behind `REFUND_BATCH_SIZE=1` default

## Rollout & Recovery Considerations

- **Merge strategy:** Default `REFUND_BATCH_SIZE=1` (behavior-preserving until pilot enables `20`).
- **Reconciliation / recovery:** Standard `cmd/reconcile` lookup for any unconfirmed transfer.

## Gaps (Blockers, Warnings, Info)

None.
