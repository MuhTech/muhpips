# MT5 EA Bridge Protocol

**Protocol version:** v1  
**Execution authority:** MT5 EA only  
**Release mode:** Demo-only

## 1. Transport and endpoints

The EA initiates every network request over HTTPS with MQL5 `WebRequest()`. Configure the API origin explicitly in MT5's allowed WebRequest URL list.

Initial API surface:

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/v1/mt5/bridge/poll` | Authenticate bridge, send heartbeat and request pending candidate signals |
| POST | `/v1/mt5/bridge/events` | Acknowledge signals and submit execution lifecycle events |
| POST | `/v1/mt5/bridge/diagnostics` | Report terminal, account-mode and symbol compatibility diagnostics |
| POST | `/v1/mt5/bridge/pair` | Exchange a one-time pairing code for a bridge credential (pairing flow only) |

All endpoints require TLS. The API must reject expired credentials and revoked bridge IDs. Credentials must be unique per terminal installation and rotatable. Broker passwords are never sent to the API. MQL5 `WebRequest()` is synchronous, must be called only by an EA or script, requires the API origin in MT5's allowed URL list, and is not executed in Strategy Tester. Use a bounded timeout from `OnTimer()` rather than placing network calls in `OnTick()`; test network transport in a separate demo-terminal forward test. See the [MetaQuotes reference](https://www.mql5.com/en/docs/network/webrequest) and [tester limitations](https://www.mql5.com/en/docs/runtime/testing).

## 2. Poll request

Example (illustrative values only):

```json
{
  "protocol_version": "1",
  "bridge_id": "brg_01JEXAMPLE",
  "request_id": "b3e4f3d4-0c55-44d5-a18b-65050c1e74d2",
  "sent_at": "2026-12-22T12:00:00Z",
  "terminal": {
    "platform": "MetaTrader5",
    "build": 0,
    "connected": true,
    "trade_allowed": true
  },
  "account": {
    "mode": "demo",
    "currency": "USD",
    "leverage": 500
  },
  "capabilities": {
    "asset_classes": ["metal", "forex", "crypto", "index", "stock"],
    "supports_market_orders": true
  },
  "symbols": [
    {
      "canonical_symbol": "XAUUSD",
      "broker_symbol": "XAUUSDm",
      "trade_mode": "full",
      "digits": 2,
      "point": 0.01,
      "tick_size": 0.01,
      "volume_min": 0.01,
      "volume_max": 100.0,
      "volume_step": 0.01
    }
  ]
}
```

Do not send account passwords or full terminal configuration. Account identifiers should be minimized and pseudonymized; use the server-issued bridge identity for routing.

## 3. Poll response

The response contains candidate signals only. It is not an instruction to execute blindly.

```json
{
  "protocol_version": "1",
  "server_time": "2026-12-22T12:00:01Z",
  "next_poll_after_ms": 5000,
  "live_authorized": false,
  "signals": []
}
```

The API must return `live_authorized: false` throughout this development branch. A live authorization field is not a switch that overrides the EA's compiled/local safety lock.

Each candidate signal must conform to `trading/contracts/signal.v1.schema.json`.

## 4. Candidate signal semantics

- `signal_id` is globally unique and immutable.
- `issued_at` and `expires_at` are UTC timestamps. The EA rejects expired signals and signals too far in the future.
- `strategy.id`, `strategy.version` and `strategy.artifact_sha256` identify the exact strategy implementation.
- `market.canonical_symbol` is the strategy-facing instrument ID. The EA resolves it using its verified mapping table.
- `execution.side` is `buy` or `sell`. Initial release supports market entry only.
- `stop_loss` is mandatory. Missing or invalid stop-loss values are rejected.
- `take_profit` is mandatory and must be a positive price. The v1 schema rejects null values; strategies without a target need a separately reviewed future contract version.
- The signal does not contain a lot size. The EA calculates volume from its own live account and symbol data.
- `risk.max_risk_pct` is expressed in percentage points (for example, `0.5` means 0.5% of equity), not as a decimal fraction. It is an upper bound requested by the strategy; the EA applies the lower of this value and its local hard cap.
- `filters.max_spread_points` and `filters.max_deviation_points` are ceilings, not suggestions.

## 5. Event acknowledgement

The EA sends a unique `event_id` for every event. Server storage must enforce uniqueness on this field and on the signal transition key.

Supported event types:

- `signal_received`
- `signal_rejected`
- `order_submitted`
- `order_accepted`
- `order_partially_filled`
- `order_filled`
- `order_failed`
- `position_modified`
- `position_closed`
- `heartbeat`

Every rejection includes a machine-readable `reason_code`, a short safe diagnostic message and the applicable policy version. Never log credentials or full raw authorization headers.

## 6. Signal lifecycle

```text
candidate
  -> delivered
  -> received
  -> validating
       -> rejected
       -> submitting
            -> accepted
            -> partially_filled
            -> filled
                 -> open
                 -> modified
                 -> closed
            -> failed
```

The EA's internal signal state must not regress, but trade-transaction callbacks can arrive in multiple stages and their arrival order is not guaranteed. The API must deduplicate by `event_id`, retain source timestamps/identifiers, and reconcile apparent out-of-order events against current orders, positions and deal history. Do not assume one trade request produces one callback or one fill. A duplicate event is idempotently acknowledged without repeating an order. An expired, rejected, failed or already-consumed signal is never re-queued for execution. See the [MetaQuotes OnTradeTransaction reference](https://www.mql5.com/en/docs/event_handlers/ontradetransaction).

## 7. EA local processing order

1. Verify HTTPS request result and bridge authentication.
2. Parse JSON with strict size, field, type and range limits.
3. Verify protocol version, signal ID, issue time and expiry.
4. Persist signal ID and a `received` journal entry before attempting execution.
5. Reject duplicates using the local journal and MT5 order/position/deal reconciliation.
6. Resolve the canonical symbol to one verified broker symbol.
7. Confirm terminal connectivity, account mode, trading permission, market status and symbol trade mode.
8. Refresh tick data and validate quote freshness.
9. Validate stop/target side, tick alignment, stop/freeze distance, spread and allowed deviation.
10. Calculate risk and volume locally (see `risk-and-release-gates.md`); round volume down to broker step and recheck risk.
11. Confirm margin availability and all strategy/account limits.
12. Submit through the EA's MQL5 trade component with a stable magic number and traceable order comment.
13. Capture the trade result and retcode. Do not treat a successful function return alone as proof of a fill.
14. Reconcile fills and positions from trade transactions and account history.
15. Keep `OnTradeTransaction()` lightweight: capture transaction identifiers/data into a local outbox and return promptly. Send events to the API from the timer/polling path. Retain unsent events locally for retry without repeating execution.

## 8. Idempotency and restart recovery

Use `signal_id` as the execution idempotency key. Before sending an order, the EA must persist the state and check:

- the local bridge journal;
- active orders and positions for the EA's magic number;
- order/deal history for the signal trace tag where supported.

After restart, reconcile broker state first. If execution outcome is uncertain, freeze new entries for that signal until reconciliation completes. Never blindly repeat a market order because the HTTP response or terminal response was lost.

## 9. Backoff and stale data

- Poll only while the terminal is connected and the EA is enabled.
- Use a bounded polling interval and exponential backoff for errors.
- Do not execute queued signals after their expiry.
- If no fresh quote is available, reject or defer only until expiry; do not substitute stale prices.
- A bridge outage may delay reporting, but it must not weaken local risk or cause duplicate orders.

## 10. Security requirements

- HTTPS only; no plain HTTP production endpoint.
- One revocable credential per installation.
- Secret material must not be embedded in source control, browser code, URLs or diagnostic logs.
- Pairing codes are one-time and short-lived.
- Validate every field as untrusted input.
- Do not support arbitrary shell commands, DLL loading, script execution or remote EA parameter changes through the bridge.
- Apply least-privilege API scopes and rate limits.
- Record credential issue, rotation and revocation events without recording secret values.
