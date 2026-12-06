---
change_id: multi-tenant-capture-retry
title: Add automatic retry for transient payment capture timeouts
readiness: BLOCKED
risk_tier: High
approval_status: stale
approved_by: @payments-lead
approved_at: 2026-12-04
base_revision: ae9bde1
owner: @payments-lead
---

# Change Specification: Add automatic retry for transient payment capture timeouts

## Problem & Business Intent

Transient 504 timeouts from the payment provider during `CapturePayment` currently fail the customer checkout immediately instead of retrying safely with an idempotency key.

## Observable Outcomes

1. Transient provider timeouts during capture retry safely up to 2 times using a collision-free idempotency key. *(Execution halted after discovering cross-tenant key collision `GAP-001`.)*

## Acceptance Criteria

1. Retry after transient 504 reuses the same tenant-scoped idempotency key and succeeds without double-charging.
2. Concurrent capture calls for the same order serialize cleanly (`<= 1` capture).
3. Two different tenants using the same client-supplied order reference never collide on provider idempotency keys.

## Domain Invariants

- At most one capture transfer per authorized order.
- Strict tenant isolation on all internal and external provider idempotency keys.

## Scope & Non-Goals

### In Scope
- `internal/payments/capture.go`

### Non-Goals
- Do not change external order reference generation in `internal/orders/` without explicit contract review.

## Relevant Modules & Contracts

- `internal/payments/capture.go` — Outbound provider capture call and idempotency key builder.
- `contracts/provider-capture/` — Provider idempotency key format contract.

## Decisions & Assumptions

- **DEC-001 (Invalidated mid-execution):** Original spec assumed existing `order_id` was globally unique across tenants. Inspection during implementation proved client-supplied order references can repeat across tenants, creating a cross-tenant capture collision risk (`GAP-001`).

## Execution Boundaries

- **Authorized paths:** `internal/payments/`, `tests/unit/`, `tests/integration/`
- **Protected paths:** `tests/protected/`, `contracts/`, `.github/`, `AGENTS.md`
- **Retry budget:** 3

## Implementation Plan

- Halted mid-execution. Returning to `reflexive-init` to settle tenant-prefixed key migration (`GAP-001`) and obtain re-approval from `@payments-lead`.

## Verification Strategy

- **Local implementation checks:** `make verify` (plus new cross-tenant idempotency collision test)
- **Protected verification:** `Verify against main baseline` CI job
- **Independent evaluation:** Fresh-context verifier pass checking cross-tenant and concurrent capture safety
- **Human approval:** Fresh re-approval required from `@payments-lead` because prior approval is now `stale`
- **Production validation:** Staged pilot verifying zero cross-tenant or duplicate capture anomalies

## Rollout & Recovery Considerations

- **Merge strategy:** Behind `CAPTURE_AUTO_RETRY=off` until key format migration is settled.
- **Reconciliation / recovery:** Must ensure in-flight authorizations using legacy key format do not double-capture during rollout.

## Gaps (Blockers, Warnings, Info)

| ID | Classification | Status | Description | Impact | Proposed Resolution / Assumption | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| GAP-001 | BLOCKER | OPEN | Existing provider idempotency key uses bare `order_ref` without `tenant_id`; adding retries amplifies cross-tenant capture collisions where Tenant B can capture Tenant A's authorization. | Severe cross-tenant security and financial integrity bug if implementation proceeds under old key format, while changing the key format affects in-flight retries (`contracts/provider-capture/`). | Halt execution; ask `@payments-lead`: (A, recommended) Prefix new idempotency keys with `tenant_id:order_id` behind a versioned contract transition and drain in-flight captures first, or (B) Migrate to server-generated UUIDv4 payment attempt IDs. | Discovered during `reflexive-execute` at `internal/payments/capture.go:74` |
