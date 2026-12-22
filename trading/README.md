# MUHPIPS Trading Workspace

This directory contains the trading system specifications and, in subsequent implementation steps, isolated Python research services, API contracts and MQL5 EA source.

## Safety posture

- Demo-only development.
- Live trading disabled.
- MT5 EA is the sole order-execution authority.
- Python emits candidate signals only.
- The EA independently validates signals and calculates volume.
- Never commit broker credentials, bridge tokens, local terminal state, account exports or real user trading history.

## Current contents

- `contracts/signal.v1.schema.json`: versioned candidate-signal contract. It intentionally has no lot-size field.
- `../docs/trading/architecture.md`: system boundaries and deployment shape.
- `../docs/trading/mt5-ea-bridge-protocol.md`: HTTPS polling, lifecycle, idempotency and recovery.
- `../docs/trading/risk-and-release-gates.md`: risk controls and test/release gates.

## Planned modules

| Module | Responsibility |
| --- | --- |
| `quant-engine/` | Python strategy research, indicators, market data and backtesting |
| `api/` | Authentication, bridge endpoints, signal queue and event persistence |
| `mt5-ea/` | MQL5 EA, local risk checks, order execution and reconciliation |
| `tests/` | Unit, contract, integration and demo verification |

These modules are intentionally not populated with placeholder execution code. Implement them against the approved contracts and tests rather than adding a second, unverified order path.

## Local development principles

1. Keep trading services isolated from the React/Vite browser bundle.
2. Run Python research without broker credentials.
3. Store bridge credentials only in the local terminal/runtime secret mechanism and server secret store.
4. Treat all external prices, signals and payloads as untrusted input.
5. Require a passing test suite before deploying a service or EA build.
