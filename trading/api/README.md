# Trading API and Orchestration

The trading API is a separate Python FastAPI service (deployed independently from the TanStack Start website runtime). It connects authenticated MT5 EA installations with the quant engine and MUHPIPS dashboard. Use Pydantic request/response models validated against the versioned JSON Schema. Run API and worker processes with the same durable PostgreSQL source of truth.

## Responsibilities

- Verify website-user JWTs separately from EA credentials.
- Issue, rotate and revoke per-installation bridge credentials.
- Pair an EA using a one-time code.
- Receive heartbeat and symbol-compatibility diagnostics.
- Validate and queue candidate signals.
- Expose only unexpired, eligible candidate signals to the EA.
- Accept idempotent EA acknowledgements and execution events.
- Maintain append-only execution and audit records.
- Serve dashboard read models for broker status, signals, orders, positions and risk.

## Security rules

- HTTPS only.
- No broker password is accepted or stored.
- Never expose bridge secrets to the browser or browser storage.
- Use least-privilege bridge scopes and per-installation revocation.
- Rate-limit polling and diagnostic endpoints.
- Validate all request bodies and enforce schema versions.
- Do not expose arbitrary command execution or remote code/EA updates.
- Return `live_authorized: false` throughout this development phase.

## Initial persistence model

Use durable PostgreSQL tables (Supabase Postgres when configured) for tenant-scoped bridge installations, broker profiles, symbol mappings, strategy versions, risk policies, candidate signals, signal deliveries, execution events and audit events. Signal claim/acknowledgement and event insertion must be transactional and idempotent. Do not treat an in-memory Python queue as durable state.

## Persistence note

This repository is Lovable-connected. Database migrations are managed through the project's approved Lovable database workflow. Do not add or edit Supabase migration files directly in this branch.
