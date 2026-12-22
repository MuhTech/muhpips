# MUHPIPS Risk Policy and Release Gates

**Current release posture:** DEMO-ONLY  
**Live trading:** DISABLED  
**Reference baseline:** Existing V5.1 risk safeguards

## 1. Non-negotiable controls

1. The MT5 EA is the final risk authority before any order.
2. Python signals do not carry a volume/lot size.
3. The EA independently computes expected loss using current broker symbol/account properties.
4. Volume is rounded down to the broker's volume step, then risk is recalculated.
5. If minimum broker volume exceeds the permitted risk budget, reject the trade. Never force the minimum lot.
6. A valid stop-loss is mandatory. A stop must remain valid after tick-size rounding.
7. Unknown contract specifications, stale prices, disconnected terminal state or missing risk inputs cause a rejection.
8. No component in this branch may enable live trading.

## 2. Initial risk envelope

Preserve the V5.1 per-trade ceiling of **0.5% of account equity** as the initial maximum. A signal may request a lower value, never a higher value. The EA's locally compiled/configured hard cap wins over any server-provided value.

This 0.5% ceiling is a control limit, not a promise that every account can safely trade every symbol. The minimum trade size, stop distance, contract size, tick value, account currency and costs may make a trade infeasible.

Daily loss, aggregate open risk, maximum positions and drawdown controls must be explicit configuration values with versioned policy. Do not silently invent defaults or treat a missing limit as unlimited. Preserve stricter existing V5.1 settings unless a reviewed change is approved.

## 3. Local volume calculation

Use current account equity and permitted risk percentage to establish a maximum cash risk budget. Use MQL5 `OrderCalcProfit()` (or an equivalently validated broker-aware method) to estimate loss from candidate entry to stop-loss in the account currency.

The calculation must account for:

- side (buy/sell);
- actual broker symbol and contract specification;
- current executable quote;
- stop-loss after tick-size normalization;
- volume minimum, maximum and step;
- account currency and broker conversion;
- expected commission and a conservative slippage allowance where available.

The EA must round candidate volume down to the broker step and recompute maximum loss at that rounded volume. If the broker minimum lot still exceeds the risk budget, reject with `MIN_VOLUME_EXCEEDS_RISK`.

Do not derive XAUUSD pip value, tick value, lot size or contract size from another broker's demo server. Query the connected terminal.

## 4. Price and broker validation

Before sending an order:

- verify the quote is fresh and bid/ask are positive;
- enforce the signal's maximum spread and deviation;
- normalize SL/TP to the symbol's tick size, not merely decimal digits;
- recheck stop distance after rounding;
- check broker stop-level and freeze-level rules;
- validate volume min/max/step;
- check trade mode, order mode, session and margin;
- verify SL is on the loss side and TP is on the profit side;
- reject if the expected reward/risk ratio violates the strategy's approved floor.

A price rounded to a valid tick can change stop distance and risk. Always recalculate after rounding.

## 5. Account-mode guard

The EA must identify account mode using MT5 account properties. For this branch:

- demo accounts may be used for tests;
- real accounts must fail initialization or remain permanently blocked;
- API response `live_authorized` remains false;
- no dashboard control may unlock real execution;
- no code change may remove the existing V5.1 real-account safety guard as part of this integration.

A later live release would require a separate reviewed change, explicit authorization, new test evidence and a deliberate deployment. It is outside this task.

## 6. Mandatory rejection codes

At minimum:

- `LIVE_ACCOUNT_LOCKED`
- `TERMINAL_DISCONNECTED`
- `TRADING_NOT_ALLOWED`
- `BRIDGE_AUTH_FAILED`
- `SIGNAL_EXPIRED`
- `SIGNAL_DUPLICATE`
- `SCHEMA_UNSUPPORTED`
- `SYMBOL_UNMAPPED`
- `SYMBOL_NOT_TRADEABLE`
- `QUOTE_STALE`
- `SPREAD_TOO_WIDE`
- `INVALID_STOP_LOSS`
- `INVALID_TICK_ALIGNMENT`
- `STOP_DISTANCE_INVALID`
- `MIN_VOLUME_EXCEEDS_RISK`
- `MARGIN_INSUFFICIENT`
- `DAILY_LIMIT_REACHED`
- `PORTFOLIO_RISK_LIMIT_REACHED`
- `BROKER_REJECTED_ORDER`
- `EXECUTION_STATE_UNCERTAIN`

## 7. Release gates

### Gate A: Static and unit tests
- Signal schema validation.
- Risk calculations for long and short positions.
- Volume-step rounding and minimum-volume rejection.
- Price tick rounding and post-rounding stop-distance checks.
- Duplicate signal and event handling.
- Invalid/expired/future-dated signal rejection.
- Real-account lock test.

### Gate B: Strategy research
- Exact strategy version and source hash recorded.
- Sufficient historical data quality and documented gaps.
- Spread, commission, swap and slippage assumptions included.
- At least 150–300 trades before making preliminary strategy-quality claims, where the strategy's natural frequency permits.
- Out-of-sample testing and walk-forward testing.
- Test across different volatility and market regimes.
- No optimization on the final holdout period.

### Gate C: MT5 demo integration
- MetaQuotes-Demo logic checks first.
- Then broker-specific demo tests (including JustMarkets Demo before any JustMarkets compatibility claim).
- Confirm contract size, tick size/value, volume min/max/step, stops level, sessions and margin on each symbol.
- Validate fills, partial fills, rejections, disconnect recovery and order reconciliation.
- Verify the same signal produces consistent decisions in Python and the EA.

### Gate D: Operational and security checks
- Bridge token pairing, revocation and rotation.
- HTTPS-only transport and MT5 URL allowlist.
- No secrets in Git, browser storage or logs.
- Restart and network-failure recovery.
- Audit records reconcile with MT5 history.
- Operator pause and kill-switch behaviour tested.
- Live lock remains active.

Passing a test gate does not establish profitability. No strategy should be described as profitable without robust, independently reproducible evidence. Backtest results are not guarantees of future performance.
