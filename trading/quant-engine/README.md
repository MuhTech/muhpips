# Python Quant Engine

The quant engine researches markets and produces versioned candidate signals. It is not an order executor and must not contain broker passwords or terminal bridge credentials.

## Responsibilities

- Normalize market data into UTC timestamps and canonical symbols.
- Calculate indicators and market-structure features deterministically.
- Run backtests with documented data, spread, commission, swap and slippage assumptions.
- Produce candidate signals that validate against `../contracts/signal.v1.schema.json`.
- Record strategy ID, semantic version and SHA-256 artifact hash for reproducibility.
- Calculate analytics from confirmed execution events, not from signals alone.

## Initial strategy migration

Use the existing XAUUSD M5 Smart Money V5.1 strategy as the first parity target. Reimplement only after its exact source artifact and parameters are available. Compare Python and MQL5 decisions using fixed historical test vectors before allowing the strategy to publish candidates.

## Rules

- Python emits a candidate signal, never a broker order.
- Do not include a lot size in the signal contract.
- Keep calculations deterministic for a fixed data set, parameters and strategy version.
- Missing, stale or low-quality data must suppress candidate generation.
- Do not claim profitability from in-sample backtests.
