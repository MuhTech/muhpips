# MUHPIPS Hybrid Trading Architecture

**Status:** Proposed implementation baseline  
**Branch:** `feature/hybrid-mt5-ea-bridge`  
**Execution policy:** Demo-only. Live trading remains disabled.

## 1. Decision

MUHPIPS will use a hybrid architecture:

- **Python quant engine:** market-data normalization, indicator calculations, strategy research, candidate signals, historical backtesting and analytics.
- **API/orchestration service:** a standalone Python FastAPI service, separate from MUHPIPS's TanStack Start frontend server. It handles authenticated bridge pairing, signal distribution, configuration, audit events and dashboard-facing read models. Use Pydantic validation against the versioned JSON contract.
- **MT5 Expert Advisor (EA):** the sole order-execution authority. It receives candidate signals, independently validates them, calculates volume, submits orders through MT5 and reconciles broker outcomes.
- **MUHPIPS web app:** presents strategy configuration, broker diagnostics, risk, backtests, positions and audit history. The browser never connects directly to a broker terminal.

The Python service must never submit broker orders. The EA must never accept an instruction that bypasses its local risk checks.

## 2. High-level flow

1. A market-data adapter normalizes bars and symbol metadata.
2. A versioned Python strategy evaluates market conditions and emits a **candidate signal**, not an order.
3. The API validates schema, strategy status, freshness, account entitlement and server-side risk policy.
4. The EA polls the API over outbound HTTPS using MT5 `WebRequest()`.
5. The EA validates the message, resolves the canonical symbol to an explicitly verified broker symbol, checks the terminal/account state and independently calculates permitted volume.
6. The EA either records a rejection with a reason code or submits an order using the MQL5 trade API.
7. Trade transactions, fills, position changes and closes are captured by a lightweight `OnTradeTransaction()` handler and reconciled into an append-only execution event stream. MT5 may report one order through multiple transaction events, and callback arrival order is not guaranteed, so use identifiers and broker-state reconciliation rather than assuming one callback equals one fill.
8. The dashboard reads persisted status and analytics. It does not infer fills from signals.

The EA uses an outbound polling model. No inbound port is opened on the user's computer, and the API cannot execute arbitrary code on the terminal. MQL5 `WebRequest()` is synchronous and is not executed by Strategy Tester: call it from a bounded `OnTimer()` polling path (not `OnTick()`), use a short timeout, and test the HTTP bridge separately on an MT5 demo terminal. Strategy Tester runs must use an offline signal/transport fixture. See the [MetaQuotes WebRequest reference](https://www.mql5.com/en/docs/network/webrequest) and [Strategy Tester limitations](https://www.mql5.com/en/docs/runtime/testing).

## 3. Component boundaries

| Component | Owns | Must not own |
| --- | --- | --- |
| Python quant engine | Research, indicators, strategy decisions, candidate signal creation | Broker credentials, order placement |
| API/orchestrator | Authentication, entitlements, signal lifecycle, event persistence, audit | Bypassing EA risk validation |
| Risk policy service | Server-side caps and policy versioning | Final volume calculation on behalf of the EA |
| MT5 EA | Local validation, sizing, order submission, broker reconciliation | Strategy research or website sessions |
| MUHPIPS frontend | Display, user configuration, approved actions | Direct broker connectivity or secret storage |

## 4. Initial market coverage

The data model must support these asset classes from the beginning:

- Metals: XAUUSD
- Forex: major, minor and selected exotic pairs
- Crypto: BTCUSD and other crypto instruments when the broker exposes them
- Indices: supported index CFDs
- Stocks: supported stock CFDs initially

A market being represented in the schema does **not** mean a broker offers it. Each broker adapter must prove symbol availability, trade mode, contract size, tick size/value, volume constraints, trading sessions, stop levels, margin requirements and account-currency conversion before enabling that instrument.

Actual exchange-traded shares or crypto spot/perpetual markets require their own exchange adapters. They are not implied by MT5 CFD support.

## 5. Symbol model

Strategies use canonical identifiers (for example, `XAUUSD`, `EURUSD`, `BTCUSD`, or a documented index identifier). A broker compatibility registry maps each canonical identifier to a verified terminal symbol.

The EA must not guess aliases. A mapping is usable only after terminal discovery and validation against symbol properties. If multiple ambiguous candidates exist, the instrument is unavailable until explicitly mapped.

## 6. MT5 EA bridge

- Transport: outbound HTTPS polling using MQL5 `WebRequest()`.
- Authentication: unique, revocable credential per bridge installation; no broker password is transmitted.
- Pairing: one-time pairing flow followed by a bridge-specific token.
- Polling: bounded interval with exponential backoff on network errors.
- Payloads: versioned JSON; strict field and range validation; reject unknown versions.
- Idempotency: persist signal IDs before execution and reconcile against active orders, positions and deal history before retrying.
- Events: send acknowledgements and execution events with unique event IDs.
- Local state: retain a small recoverable journal under the terminal's runtime files; never commit credentials or runtime state.

The EA is the only component authorized to place, modify or close positions in the initial release.

## 7. Failure policy

Fail closed. No new trade is permitted when any required condition is unknown or invalid, including:

- bridge authentication or transport failure;
- stale or expired signal;
- unknown schema or strategy version;
- unsupported or ambiguous symbol mapping;
- disconnected terminal or trading disabled;
- real account while the live release lock is active;
- spread, market-session, stop-distance or slippage limit breach;
- volume below broker minimum or above permitted risk;
- missing/invalid stop loss;
- duplicate signal or unresolved execution state;
- incomplete account, symbol or risk metadata.

A bridge outage must not cause a queued signal to be executed after its expiry.

## 8. Persistence and audit

Use durable PostgreSQL-compatible persistence as the system of record (Supabase Postgres when the MUHPIPS project database is configured). Keep a database-backed signal queue/outbox for the first deployment rather than introducing a second queue service before it is needed. Suggested records include users/tenants, bridge installations, broker profiles, symbol mappings, strategy versions, risk policies, candidate signals, signal deliveries, execution events, and audit events. Enforce tenant isolation and server-side authorization.

Persist at least:

- bridge installation and revocation state;
- broker profile and verified symbol mapping;
- strategy ID, version and artifact hash;
- candidate signal and expiry;
- signal validation decision and reason code;
- order request, broker retcode, order/deal/position identifiers;
- partial-fill, fill, modification and close events;
- risk inputs and calculated maximum loss;
- operator configuration changes and consent records.

Use append-only event records for execution history. Do not store broker passwords, terminal passwords, raw access tokens or secrets in application tables or logs.

Database migrations remain subject to the repository's Lovable-managed database workflow. Do not create or edit Supabase migrations directly in this branch; implement schema changes through the project's approved database editor/workflow.

## 9. Deployment topology

For the first release, the MT5 terminal and EA run on a user's Windows machine or controlled Windows VPS. Python and API services may be hosted separately. The browser only communicates with the authenticated API. Website users authenticate with the existing website identity provider (Supabase JWT when configured); MT5 terminals use a separate per-installation bridge credential. Never reuse a user session token as an EA credential.

The EA must display bridge status, last successful poll, account mode, broker server, symbol diagnostics and the current safety-lock state inside MT5 and report a safe subset to the dashboard.

## 10. Repository layout

```text
docs/trading/                  architecture, protocol, risk and verification docs
trading/contracts/             versioned signal contract
trading/quant-engine/          Python strategy and research package (next implementation step)
trading/api/                   bridge API and orchestration (next implementation step)
trading/mt5-ea/                MQL5 EA and include modules (next implementation step)
trading/tests/                 contract, risk and integration test plans
```

This branch adds specifications and contracts first. It does not replace the existing MUHPIPS frontend or the V5.1 EA source.
