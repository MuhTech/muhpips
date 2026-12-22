# MUHPIPS Hybrid Trading Test Plan

This plan applies to the candidate-signal contract, Python quant engine, API/orchestrator and MT5 EA. All execution tests in this phase use demo accounts only.

## 1. Contract tests

- Accept a valid v1 candidate signal.
- Reject missing required fields and unknown properties.
- Reject unknown schema versions.
- Reject invalid UUIDs, malformed timestamps and expired signals.
- Reject timestamps implausibly far in the future.
- Reject unsupported asset class, timeframe, order type or side.
- Reject a risk percentage above 0.5%.
- Confirm the schema has no volume/lot-size property.
- Reject non-finite numeric values at implementation level.

## 2. Risk-engine tests

Test long and short positions over FX, metals, crypto, indices and stocks using broker-provided symbol properties.

- Risk budget equals equity multiplied by the effective risk cap.
- Effective cap is the lower of strategy request and local hard cap.
- Cash risk is recalculated after price/tick normalization.
- Volume is rounded down to min/step/max constraints.
- Minimum volume exceeding risk returns `MIN_VOLUME_EXCEEDS_RISK`.
- Invalid tick size, tick value, contract size or account-currency conversion rejects.
- Wider spread, invalid stops and invalid reward/risk reject.
- Stop distance remains valid after rounding.
- Margin insufficiency rejects.
- Missing daily/portfolio risk policy rejects instead of defaulting to unlimited.

## 3. Bridge and idempotency tests

- Successful pairing and authenticated polling.
- Revoked, expired and invalid bridge credential rejection.
- Duplicate poll request handling.
- Duplicate signal delivery does not create a second order.
- Duplicate event delivery is idempotently acknowledged.
- API outage followed by reconnection.
- EA terminal restart with pending and uncertain signals.
- Use a mock/offline transport fixture for Strategy Tester runs because MQL5 `WebRequest()` is not executed by Strategy Tester.
- Verify actual HTTPS polling separately on an MT5 demo terminal, including the configured WebRequest URL allowlist, synchronous timeout and retry/backoff behaviour.
- Server timeout after order submission followed by successful broker reconciliation.
- Signal expires while offline and is not executed on reconnect.
- Unsent execution events are retried without repeating an order.

## 4. MT5 demo integration tests

- MetaQuotes-Demo connection and terminal trade permission.
- Broker symbol mapping for each enabled instrument.
- Verify contract size, tick size/value, volume min/max/step, stops/freeze levels, trade mode, sessions and margin.
- Market order accepted, rejected and partially filled.
- Stop-loss and take-profit placed correctly.
- Trade transaction lifecycle and close reconciliation.
- Simulate multiple and out-of-order `OnTradeTransaction()` notifications; ensure identifiers and history reconciliation produce one consistent order/position state.
- Spread widening and slippage limit.
- Disconnection during poll and during order-state reporting.
- EA restart with open positions.
- Real account is blocked by the local release lock.

## 5. Strategy verification

- Python and MQL5 implementations produce matching signal decisions on the same fixed test vectors.
- Backtest uses documented data source, timezone, modelling mode and symbol specification.
- Include variable spread, commission, swap and conservative slippage.
- Separate in-sample, validation and final out-of-sample periods.
- Perform walk-forward and market-regime analysis.
- Record every run's strategy version, source hash, parameters and data window.
- Build a representative sample (target 150–300 completed trades where the strategy's frequency permits) before making preliminary strategy-quality statements.
- Do not optimize against the final holdout period.

## 6. Operational release checks

- No secrets in Git history, browser local storage, source maps or logs.
- API is HTTPS-only and MT5 WebRequest allowlist is documented.
- Bridge credential can be rotated and revoked.
- Audit events reconcile to MT5 orders, deals and positions.
- Dashboard accurately distinguishes candidate, submitted, accepted, filled, rejected and closed states.
- Live trading remains disabled in EA, API and dashboard.
- Test reports are retained with commit SHA, EA build, terminal build, broker server and account mode.

## 7. Exit criteria

The bridge is ready for controlled demo forward-testing only when all contract, risk, idempotency, restart, broker-compatibility and account-lock tests pass. Passing this plan does not prove strategy profitability and does not authorize live trading.
