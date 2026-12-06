---
change_id: self-service-order-cancellation
title: Implement self-service paid order cancellation before dispatch
readiness: READY
risk_tier: High
approval_status: approved
approved_by: @orders-lead, @payments-lead
approved_at: 2026-12-05
base_revision: 459f140
owner: @orders-lead
---

# Change Specification: Implement self-service paid order cancellation before dispatch

## Problem & Business Intent

Customers cannot self-cancel paid orders awaiting warehouse dispatch without opening a support ticket. Allow self-service cancellation up until Orders commits the order to dispatch, while guaranteeing at most one refund transfer per cancelled order.

## Observable Outcomes

1. Eligible customers see `Cancelled` -> `Refund pending` -> `Refund confirmed` states after cancelling a paid, undispatched order.
2. Competing cancel and dispatch transitions serialize deterministically: exactly one wins.
3. Duplicate cancel clicks return the existing cancellation and refund status without creating a second refund transfer.

## Acceptance Criteria

1. Cancel commits before dispatch -> order marked `CANCELLED`, dispatch returns `409 Conflict`, exactly 1 refund instruction recorded.
2. Dispatch commits before cancel -> order remains `DISPATCHED`, cancel returns `409 Conflict`, 0 refund instructions recorded.
3. Duplicate customer cancel request -> returns existing cancellation/refund state, `<= 1` provider transfer.
4. Customer attempting to cancel another customer's order receives `403 Forbidden`.
5. Worker crash after provider transfer but before ack reply replays the same deterministic refund identity without duplicating transfer.

## Domain Invariants

- At most one monetary refund per cancelled order across retries, concurrent requests, and worker restarts.
- A customer may cancel only their own order inside their tenant.
- `orders_role` writes only `orders.*` and `orders.refund_instructions`; `payments_role` writes only `payments.*` (enforced by PostgreSQL role grants).
- All money amounts use `int64` minor units (no floating-point types).

## Scope & Non-Goals

### In Scope
- `internal/orders/` row-locked cancel/dispatch transitions and transactional outbox insert.
- `internal/payments/` idempotent refund worker consuming `orders.refund_instructions`.
- Feature flag `SELF_SERVICE_CANCEL=off` by default.

### Non-Goals
- Post-dispatch returns remain in the existing returns workflow.
- Partial line-item refunds are out of scope.

## Relevant Modules & Contracts

- `internal/orders/store.go` — Owns order state transitions and outbox write (`@orders-lead`).
- `internal/payments/worker.go` — Owns provider refund calls and ledger persistence (`@payments-lead`).
- `contracts/refund-request/` — Frozen schema shared between Orders and Payments (CODEOWNERS-locked).

## Decisions & Assumptions

- **DEC-001:** Persist deterministic refund identity (`refund_id`) before outbound provider call so worker restart replays the identical provider idempotency key.
- **DEC-002:** Use `SELECT ... FOR UPDATE` row locking in `orders` transaction to eliminate cancel/dispatch TOCTOU races.

## Execution Boundaries

- **Authorized paths:** `internal/orders/`, `internal/payments/`, `internal/httpapi/`, `tests/unit/`, `tests/integration/`
- **Protected paths:** `tests/protected/`, `contracts/`, `db/init/`, `.github/`, `AGENTS.md`
- **Retry budget:** 3

## Implementation Plan

1. Add transactional row-locked cancellation path in `internal/orders/` writing `orders.refund_instructions`.
2. Implement deterministic-key refund worker in `internal/payments/` with dropped-reply simulator tests.
3. Gate HTTP endpoint behind `SELF_SERVICE_CANCEL=off` and add concurrency tests covering both race orderings.

## Verification Strategy

- **Local implementation checks:** `make verify` (build, vet, architecture/DB role tests, `-race` unit/integration, protected suite)
- **Protected verification:** `Verify against main baseline` CI job + `CODEOWNERS` check
- **Independent evaluation:** Fresh-context verifier pass using `templates/independent-verifier-prompt.md` (builder chat and summary withheld)
- **Human approval:** Explicit merge approval from `@orders-lead` and `@payments-lead` (flag OFF); separate release-owner approval for pilot exposure
- **Production validation:** 20-order staffed pilot cohort watching 10-minute confirmation SLA and duplicate count

## Rollout & Recovery Considerations

- **Merge strategy:** Inactive behind feature flag `SELF_SERVICE_CANCEL=off` by default.
- **Pilot & pause criteria:** 20-order cohort; pause intake on any duplicate transfer or refund pending past 10 minutes; expand only at 0 duplicates, 100% confirmed within 10 minutes, and `>= 90%` self-service completion.
- **Reconciliation / recovery:** Payments ops runs read-only provider transfer lookup (`cmd/reconcile`) for any pending refund past replay window before deciding whether to confirm or escalate.

## Gaps (Blockers, Warnings, Info)

| ID | Classification | Status | Description | Impact | Proposed Resolution / Assumption | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| GAP-001 | BLOCKER | RESOLVED | Competing cancel vs. dispatch winning rule needed explicit contract. | Could refund an already-dispatched order. | Settled: first committed row-locked transition wins; loser gets `409 Conflict`. | Approved by `@orders-lead` & `@payments-lead` on 2026-12-05 |
| GAP-002 | INFO | OPEN | Provider replay window expires after 24 hours. | Expired-window lookup must be verified in Payments sandbox before pilot expansion. | Track explicitly as an untested gap in PR handoff and verify in sandbox before enabling pilot. | `docs/domain.md#provider-replay` |
