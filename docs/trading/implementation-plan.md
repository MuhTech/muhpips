# MUHPIPS Hybrid Trading Implementation Plan

**Target branch:** `feature/hybrid-mt5-ea-bridge`  
**Execution transport:** MT5 EA bridge over outbound HTTPS  
**Current state:** Specification and contract scaffold committed; no live execution code enabled.

## Implementation sequence

### Work package 0: Source and parity prerequisites

- Bring the exact, verified `XAUUSD_M5_SmartMoney_V5_1.mq5` source into `trading/mt5-ea/`.
- Record its SHA-256, compiler/build, magic number, parameters and source version.
- Preserve the real-account initialization lock and disabled live-trading flag.
- Capture fixed historical test vectors that represent valid setups, rejected setups, stop/target calculations and edge cases.
- Do not rewrite V5.1 from memory. The inspected MUHPIPS GitHub branch did not contain an MQL5 source file, and the external quant-trading-bot repository did not expose a verifiable trading-engine implementation.

**Exit:** source artifact and expected decision fixtures are reviewed and identifiable.

### Work package 1: Contract and policy layer

- Use `trading/contracts/signal.v1.schema.json` as the canonical candidate signal contract.
- Add API Pydantic models and a format-aware JSON Schema validator.
- Add versioned risk-policy models with explicit daily, portfolio and position caps.
- Build deterministic unit tests for long/short sizing, symbol precision, risk budgets and rejection codes.

**Exit:** schema and risk-policy unit tests pass; no candidate signal can supply volume.

### Work package 2: Python quant engine

Proposed package modules:

```text
trading/quant-engine/
  market_data/       normalized bars, quotes and symbol metadata
  indicators/        ATR, volatility and structure features
  strategies/        versioned strategy implementations
  signal_builder/    candidate signal construction
  backtesting/       event-driven historical simulation
  analytics/         drawdown, expectancy and execution metrics
```

- Implement the first strategy parity target from the verified V5.1 source.
- Keep all times UTC and symbols canonical.
- Version every strategy and hash the exact executable artifact.
- Model spread, commission, swap, slippage, data gaps and trading sessions.
- Emit only candidates that pass the signal schema and freshness checks.

**Exit:** Python outputs match the agreed MQL5 decision fixtures on identical input data.

### Work package 3: API and durable orchestration

- Implement a standalone FastAPI service in `trading/api/`; do not add the broker bridge to the TanStack Start SSR entrypoint.
- Add separate website-user JWT and EA bridge authentication.
- Implement pairing, polling, diagnostics and execution-event endpoints documented in `mt5-ea-bridge-protocol.md`.
- Store signals, deliveries and events durably in PostgreSQL; use transactional claim/acknowledgement and unique event IDs.
- Keep tenant isolation and credential rotation/revocation.
- Use the project's approved Lovable-managed database workflow for Supabase schema changes.

**Exit:** API contract/integration tests pass; revoked credentials fail; repeated requests/events are idempotent.

### Work package 4: MT5 EA bridge integration

Proposed MQL5 event responsibilities:

- `OnInit()`: inspect account mode, enforce the hard demo-only lock, load local journal and start the timer.
- `OnTimer()`: bounded HTTPS polling, parsing, signal queue processing, event outbox retries and diagnostics.
- `OnTick()`: only local price/position checks needed by the strategy; no blocking network requests.
- `OnTradeTransaction()`: capture transaction identifiers quickly and enqueue them for reconciliation; do not assume callbacks arrive in a simple order.
- `OnDeinit()`: stop timers and persist safe local state.

Refactor V5.1 into small include modules only after its original source is available. Keep the EA as the sole execution authority and maintain one stable magic number/trace scheme per strategy instance.

**Exit:** MetaEditor compile succeeds; all local risk and idempotency tests pass; real accounts are rejected.

### Work package 5: Broker compatibility

For each broker/account/symbol combination, record and verify:

- server, demo/live account mode and terminal build;
- symbol trade mode and order capabilities;
- contract size, tick size, tick value and digits;
- volume minimum, maximum and step;
- stop level, freeze level and execution/filling rules;
- margin requirements, sessions, spread and trading status.

Start with MetaQuotes-Demo for logic checks, then JustMarkets Demo for broker-specific compatibility. Do not mark a market supported merely because its canonical asset class exists in the schema.

**Exit:** per-symbol diagnostics pass on the target broker demo account and unsupported symbols fail closed.

### Work package 6: Dashboard and operations

- Add broker connection/bridge status, diagnostics and strategy version visibility.
- Distinguish candidate, delivered, received, rejected, submitted, accepted, partial fill, fill and close states.
- Display risk inputs, risk budget, estimated loss, rejection codes and source timestamps.
- Add pause/disable controls that stop new signal delivery without hiding open positions or audit history.
- Keep all actions server-authorized and audited; browser code never stores the EA token.

**Exit:** dashboard state matches API event history and terminal reconciliation.

### Work package 7: Demo forward validation

- Run Strategy Tester with offline fixtures only; MQL5 WebRequest is not executed there.
- Run the network bridge separately on MT5 demo terminal(s).
- Verify network interruption, terminal restart, partial fills, broker rejections, duplicate delivery and reconciliation recovery.
- Run out-of-sample and walk-forward strategy evaluation with realistic costs.
- Retain tester reports, Experts/Journal logs, strategy hashes and broker metadata.

**Exit:** all test-plan gates pass. The live-trading lock remains disabled after this milestone.

## Explicit non-goals for this branch

- No live trading or real-account activation.
- No use of the unverified external repository's downloader/installer.
- No broker passwords or bridge secrets in Git or browser storage.
- No direct changes to Lovable-managed Supabase migration files.
- No profitability claim based on a small or in-sample backtest.
