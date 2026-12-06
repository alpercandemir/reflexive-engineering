---
change_id: invoice-date-range-filter
title: Add date-range filter to tenant-scoped order list endpoint
readiness: READY_WITH_WARNINGS
risk_tier: Standard
approval_status: not_required
approved_by: none
approved_at: none
base_revision: 459f140
owner: @orders-eng
---

# Change Specification: Add date-range filter to tenant-scoped order list endpoint

## Problem & Business Intent

Tenants need to filter `GET /v1/orders` by `from` and `to` RFC-3339 timestamps so accounting teams can retrieve a single billing period without downloading all historical orders.

## Observable Outcomes

1. `GET /v1/orders?from=<ts>&to=<ts>` returns only orders belonging to the authenticated tenant whose `created_at` falls within `[from, to]` inclusive.
2. Invalid timestamps or `from > to` return `400 Bad Request` with a clear validation message.

## Acceptance Criteria

1. Matching tenant orders inside `[from, to]` are returned in deterministic newest-first order.
2. Empty range returns `200 OK` with `{"orders": []}`.
3. Requests from Tenant A never return Tenant B orders even when timestamps overlap.
4. `from > to` or malformed RFC-3339 timestamps return `400 Bad Request`.

## Domain Invariants

- Every order query requires a non-empty typed `tenantID` parameter.
- `internal/httpapi/` must not import `pgx` directly.

## Scope & Non-Goals

### In Scope
- `internal/orders/store.go` (`ListOrders` filter parameters)
- `internal/httpapi/orders_handler.go` (query parsing and validation)
- `tests/unit/` and `tests/integration/` tests

### Non-Goals
- Do not change cursor pagination contract or add CSV export formatting.

## Relevant Modules & Contracts

- `internal/orders/store.go` — Order query helpers.
- `internal/httpapi/orders_handler.go` — HTTP query parameter validation.

## Decisions & Assumptions

- **DEC-001:** Filter bounds are inclusive (`created_at >= from AND created_at <= to`), matching existing API conventions.
- **DEC-002 (WARNING assumption — `GAP-001`):** When two orders share an identical `created_at` timestamp, break ties deterministically by `order_id DESC`. Reversible and non-breaking.

## Execution Boundaries

- **Authorized paths:** `internal/orders/`, `internal/httpapi/`, `tests/unit/`, `tests/integration/`
- **Protected paths:** `tests/protected/`, `contracts/`, `.github/`, `AGENTS.md`
- **Retry budget:** 3

## Implementation Plan

1. Add optional `From`/`To` fields to `orders.ListFilter` while keeping `TenantID` mandatory.
2. Parse and validate RFC-3339 bounds in `orders_handler.go`.
3. Add deterministic `ORDER BY created_at DESC, id DESC` tie-breaker and cross-tenant integration tests.

## Verification Strategy

- **Local implementation checks:** `make verify`
- **Protected verification:** `Verify against main baseline` CI job
- **Independent evaluation:** Peer review or fresh-context verifier checking cross-tenant isolation and tie-breaker edge case
- **Human approval:** Accountable engineer review on PR
- **Production validation:** Standard monitoring

## Rollout & Recovery Considerations

Not applicable (additive optional query parameters; backward compatible).

## Gaps (Blockers, Warnings, Info)

| ID | Classification | Status | Description | Impact | Proposed Resolution / Assumption | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| GAP-001 | WARNING | OPEN | Tie-breaking order when two orders have the exact same `created_at` millisecond was not specified by requester. | Non-deterministic SQL ordering could cause flaky tests or unstable page boundaries. | Proceed with `ORDER BY created_at DESC, id DESC`; documented, deterministic, and trivially reversible if product prefers ascending ID. | `internal/orders/store.go` currently orders by `created_at DESC` only |
