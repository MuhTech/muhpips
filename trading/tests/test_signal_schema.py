"""Contract tests for the MUHPIPS candidate signal schema.

Run from the repository root:
    python -m pip install -r trading/requirements-dev.txt
    python -m pytest trading/tests/test_signal_schema.py
"""

import json
from pathlib import Path

from jsonschema import Draft202012Validator, FormatChecker


SCHEMA_PATH = (
    Path(__file__).resolve().parents[1] / "contracts" / "signal.v1.schema.json"
)


def load_schema():
    return json.loads(SCHEMA_PATH.read_text(encoding="utf-8"))


def valid_signal():
    return {
        "schema_version": "1.0",
        "signal_id": "b3e4f3d4-0c55-44d5-a18b-65050c1e74d2",
        "issued_at": "2026-12-22T12:00:00Z",
        "expires_at": "2026-12-22T12:01:00Z",
        "strategy": {
            "id": "muhpips.smc.xauusd.m5",
            "version": "5.1.0",
            "artifact_sha256": "a" * 64,
        },
        "market": {
            "asset_class": "metal",
            "canonical_symbol": "XAUUSD",
            "timeframe": "M5",
        },
        "execution": {
            "side": "buy",
            "order_type": "market",
            "reference_price": 2650.0,
            "stop_loss": 2645.0,
            "take_profit": 2660.0,
        },
        "risk": {
            "max_risk_pct": 0.5,
            "risk_basis": "equity",
        },
        "filters": {
            "max_spread_points": 50,
            "max_deviation_points": 20,
            "min_reward_risk": 1.5,
        },
    }


def validator():
    schema = load_schema()
    Draft202012Validator.check_schema(schema)
    return Draft202012Validator(schema, format_checker=FormatChecker())


def test_valid_signal_is_accepted():
    validator().validate(valid_signal())


def test_risk_cap_is_at_most_half_percent():
    signal = valid_signal()
    signal["risk"]["max_risk_pct"] = 0.6
    assert not validator().is_valid(signal)


def test_lower_risk_is_accepted():
    signal = valid_signal()
    signal["risk"]["max_risk_pct"] = 0.25
    validator().validate(signal)


def test_volume_is_not_part_of_the_signal_contract():
    signal = valid_signal()
    signal["execution"]["volume"] = 0.01
    assert not validator().is_valid(signal)


def test_stop_loss_is_mandatory():
    signal = valid_signal()
    del signal["execution"]["stop_loss"]
    assert not validator().is_valid(signal)


def test_take_profit_is_mandatory_in_v1():
    signal = valid_signal()
    signal["execution"]["take_profit"] = None
    assert not validator().is_valid(signal)


def test_unknown_properties_are_rejected():
    signal = valid_signal()
    signal["broker_password"] = "must-never-be-accepted"
    assert not validator().is_valid(signal)


def test_unknown_asset_class_is_rejected():
    signal = valid_signal()
    signal["market"]["asset_class"] = "unlisted_asset"
    assert not validator().is_valid(signal)


def test_invalid_timestamp_is_rejected():
    signal = valid_signal()
    signal["issued_at"] = "not-a-timestamp"
    assert not validator().is_valid(signal)


def test_invalid_strategy_hash_is_rejected():
    signal = valid_signal()
    signal["strategy"]["artifact_sha256"] = "not-a-sha256"
    assert not validator().is_valid(signal)
