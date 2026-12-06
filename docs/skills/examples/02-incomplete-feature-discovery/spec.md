---
change_id: add-order-export-endpoint
title: Add order export endpoint for operations and customers
readiness: BLOCKED
risk_tier: Standard
approval_status: not_required
approved_by: none
approved_at: none
base_revision: 459f140
owner: @orders-lead
---

# Change Specification: Add order export endpoint for operations and customers

## Problem & Business Intent

Product requested "add an order export feature" without specifying caller authorization, export format, maximum date range, or whether payment provider references should appear in the output.

## Observable Outcomes

1. Authorized callers can export scoped order records in the agreed format without leaking cross-tenant or restricted payment data. *(Blocked pending caller/schema answers below.)*

## Acceptance Criteria

1. Caller receives only orders belonging to their authorized scope (tenant/customer boundary enforced).
2. Empty date range returns a valid empty export (not 500).
3. Cross-tenant order IDs or unauthorized roles receive `403 Forbidden`.

## Domain Invariants

- Tenant A must never read Tenant B order or payment records.
- `orders` module must not query `payments.*` tables directly (PostgreSQL role isolation).
- Monetary amounts must be formatted from integer minor units (`int64`), never `float64`.

## Scope & Non-Goals

### In Scope
- New read-only export endpoint under `internal/httpapi/` and `internal/orders/`.

### Non-Goals
- Do not add background job queues or email delivery in this change unless discovery confirms async export is required.

## Relevant Modules & Contracts

- `internal/orders/` — Owns order records and tenant/customer filtering.
- `internal/httpapi/` — HTTP handlers and auth middleware.
- `docs/domain.md` — Tenant isolation and monetary representation rules.

## Decisions & Assumptions

- Discovery inspected `internal/orders/` and `docs/architecture.md` first (confirmed `orders_role` cannot read `payments.*`) before surfacing targeted questions.

## Execution Boundaries

- **Authorized paths:** `internal/orders/`, `internal/httpapi/`, `tests/unit/`, `tests/integration/`
- **Protected paths:** `tests/protected/`, `contracts/`, `db/init/`, `AGENTS.md`
- **Retry budget:** 3

## Implementation Plan

- Pending resolution of `GAP-001` and `GAP-002` via interactive discovery (`reflexive-init`).

## Verification Strategy

- **Local implementation checks:** `make verify` (including cross-tenant isolation test and no-float AST check)
- **Protected verification:** `Verify against main baseline` CI job
- **Independent evaluation:** Fresh-context verifier pass or peer review on auth/tenant edge cases
- **Human approval:** Accountable engineer review on PR
- **Production validation:** Standard post-deploy monitoring

## Rollout & Recovery Considerations

Not applicable unless async batch export or payment data inclusion escalates this change to `High` risk.

## Gaps (Blockers, Warnings, Info)

| ID | Classification | Status | Description | Impact | Proposed Resolution / Assumption | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| GAP-001 | BLOCKER | OPEN | Caller authorization scope is unspecified (self-service customer export vs. tenant-admin export). | Choosing the wrong scope either leaks peer customer orders within a tenant or breaks operations workflows. | Ask user: (A, recommended) Tenant-admin only for all tenant orders, (B) Customer self-service for own orders only, or (C) Both with role-based filtering. | `internal/httpapi/auth.go` distinguishes `customer` and `tenant_admin` roles |
| GAP-002 | BLOCKER | OPEN | Unclear whether exported rows must include payment settlement status / provider reference. | `orders_role` is mechanically denied access to `payments.*`; including payment fields requires a read-only contract across modules and raises risk. | Ask user: (A, recommended) Orders fields only (`order_id`, `status`, `amount_minor`, `currency`, `created_at`) in CSV/JSON, or (B) Join payment status via Payments service interface. | `db/init/00_roles.sql` (`SQLSTATE 42501` on `payments.*`) |
| GAP-003 | INFO | OPEN | Existing `ListOrders` query has no upper bound on result count. | Large tenants could trigger slow responses if export reuses unbounded queries. | Recommend adding a 90-day window or 10,000-row cap once `GAP-001` is settled. | `internal/orders/store.go` |
