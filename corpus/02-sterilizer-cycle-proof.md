# Central Sterile Processing Sterilizer-Cycle Proof Policy

POLICY_PACK: knolo-pack-medical-device-fda-recall-lot
POLICY_VERSION: 2026.1
RULE_ID: sterilizer-cycle-proof
KEYWORDS: medical device fda recall lot policy rule sterilizer cycle proof biological indicator

**Sterilizer Validation Minimums**

- `MIN_STERILIZER_TEMP_C = 132`
- `MIN_STERILIZER_HOLD_MIN = 4`
- `REQUIRE_BIOLOGICAL_INDICATOR_PASS = true`
- `REQUIRE_CHEMICAL_INTEGRATOR_PASS = true`
- `MAX_SHELF_LIFE_DAYS = 180`

1. Every lot with `requiresSterilization === true` MUST satisfy `sterilizerTempC >= 132`, `sterilizerHoldMin >= 4`, `biologicalIndicatorPass === true`, `chemicalIntegratorPass === true`, and `daysSinceSterilization <= 180`.
2. Any failed or expired sterilizer cycle proof MUST fail closed with `DENY_STERILIZER_CYCLE_FAILED`.
