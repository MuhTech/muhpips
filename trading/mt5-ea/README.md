# MT5 Expert Advisor

The MT5 EA is the sole order-execution authority in MUHPIPS.

## Required responsibilities

- Pair with the MUHPIPS bridge using a short-lived one-time pairing code.
- Poll the API over outbound HTTPS using MQL5 `WebRequest()`.
- Validate protocol version, signal freshness, symbol mapping and all signal fields.
- Enforce the local demo-only release lock.
- Recalculate volume and risk from current account and broker symbol properties.
- Reject invalid risk, stop, spread, quote, margin and market-session conditions.
- Submit market orders through the MQL5 trade library.
- Reconcile order, deal and position events after partial fills, restarts and network failures.
- Persist a local idempotency journal and report lifecycle events to the API.

## Proposed source layout

```text
mt5-ea/
  MuhpipsBridgeEA.mq5       EA lifecycle, timer and orchestration
  Include/
    BridgeClient.mqh        HTTPS transport and authentication
    SignalParser.mqh        Strict v1 signal parser
    SymbolRegistry.mqh      Explicit canonical-to-broker symbol mapping
    RiskGuard.mqh           Local volume and loss calculation
    ExecutionManager.mqh    CTrade submission and retcode handling
    TradeReconciler.mqh     OnTradeTransaction and restart recovery
    LocalJournal.mqh        Durable signal/event idempotency
```

## V5.1 integration rule

The inspected MUHPIPS GitHub branch did not contain an MQL5 source file. The existing V5.1 EA must be added from its verified source artifact before code-level integration. Do not recreate it from memory or replace its strategy with a new implementation.

When V5.1 source is introduced:

1. Preserve its real-account lock and `ALLOW_LIVE_TRADING=false` posture.
2. Preserve the strict 0.5% risk ceiling and minimum-volume rejection.
3. Carry forward the initial-R/position-identifier handling unless a reviewed test proves a change is safe.
4. Address the previously identified daily-history scan, active-FVG overwrite and post-tick-rounding stop-distance issues.
5. Compile and test each change in MetaEditor before connecting it to the bridge.

Do not add an EA that can place orders until the risk, idempotency and demo-only tests in `trading/tests/TEST_PLAN.md` exist and pass.
