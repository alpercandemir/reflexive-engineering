---
change_id: late-webhook-idempotent-ack
title: Acknowledge matching late provider refund webhooks without opening manual review tasks
readiness: READY
risk_tier: Standard
approval_status: approved
approved_by: @payments-lead
approved_at: 2026-12-05
base_revision: 49a24ec
owner: @payments-lead
---

# Change Specification: Acknowledge matching late provider refund webhooks without opening manual review tasks

## Problem & Business Intent

During the first 20-order pilot, two refunds were reconciled as `CONFIRMED` at T+12m, and delayed provider webhooks arriving at T+18m opened redundant manual review tasks even when provider transfer ID and amount matched the ledger exactly.

## Observable Outcomes

1. Late webhook matching an already-confirmed refund (same `provider_transfer_id` and exact `amount_minor` + `currency`) returns `200 OK` and opens zero manual review tasks.
2. Late webhook with a conflicting `amount_minor`, `currency`, or `provider_transfer_id` preserves the recorded refund state and creates a `refund_webhook_mismatch` alert for Payments.

## Acceptance Criteria

1. Matching late webhook on `CONFIRMED` refund -> idempotent `200 OK`, 0 review tasks, ledger unchanged.
2. Conflicting amount late webhook on `CONFIRMED` refund -> ledger preserved, `refund_webhook_mismatch` alert recorded.
3. Unrecognized refund ID -> `404 Not Found` (no silent swallow).

## Domain Invariants

- Late webhook processing must never overwrite a `CONFIRMED` refund's recorded amount or trigger a second outbound transfer.
- `payments_role` stays within `payments.*` schema boundaries.

## Scope & Non-Goals

### In Scope
- `internal/payments/webhook.go`
- `tests/integration/webhook_test.go`

### Non-Goals
- Do not modify pre-deadline lookup polling schedule or Orders cancellation state machine.

## Relevant Modules & Contracts

- `internal/payments/webhook.go` — Provider webhook handler.
- `contracts/provider-webhook/` — Inbound provider event schema.

## Decisions & Assumptions

- **DEC-001:** Created in Claude Code (`/reflexive-init`), approved by `@payments-lead`, and designed to be resumed by a completely different agent (OpenAI Codex `$reflexive-execute`) using only persisted repository artifacts.

## Execution Boundaries

- **Authorized paths:** `internal/payments/`, `tests/unit/`, `tests/integration/`
- **Protected paths:** `tests/protected/`, `contracts/`, `.github/`, `AGENTS.md`
- **Retry budget:** 3

## Implementation Plan

1. Compare incoming webhook `provider_transfer_id`, `amount_minor`, and `currency` against confirmed ledger row.
2. Return idempotent `200 OK` on exact match; emit `refund_webhook_mismatch` anomaly on mismatch.
3. Add integration tests for both matching and conflicting late webhooks.

## Verification Strategy

- **Local implementation checks:** `make verify`
- **Protected verification:** `Verify against main baseline` CI job
- **Independent evaluation:** Fresh-context verifier pass or peer review on mismatch branch
- **Human approval:** `@payments-lead` PR sign-off
- **Production validation:** Verify zero redundant tasks in Pilot 2

## Rollout & Recovery Considerations

Not applicable beyond standard deploy; mismatch branch preserves ledger state safely.

## Gaps (Blockers, Warnings, Info)

None.
