# Implant Registry Completeness and Conflicting Lot Record Policy

POLICY_PACK: knolo-pack-medical-device-fda-recall-lot
POLICY_VERSION: 2026.1
RULE_ID: implant-registry-integrity
KEYWORDS: medical device fda recall lot policy rule implant registry incomplete ambiguous

**Registry Completeness and Lot Consistency Checks**

- `ALLOWED_DEVICE_RISK_CLASSES = I,II,III`
- `REQUIRE_IMPLANT_REGISTRY_FOR_CLASS_III = true`
- `REJECT_DUPLICATE_LOT_CONFLICTS = true`

1. Incomplete implant registry (`ABSTAIN_INCOMPLETE_IMPLANT_REGISTRY`):
   - Empty `lots` list, invalid `lotNumber` (must match `LOT-[A-Z0-9]{6}`), invalid `udiDi` (must match `UDI-[0-9]{8}`), unknown `deviceRiskClass`, unknown `recallClass` or `parentLotRecallClass`, or any Class-III implantable lot (`deviceRiskClass === 'III'`) lacking a valid `implantRegistryId` (must match `REG-[0-9]{6}`) or lacking `serialTraceable === true`.
2. Ambiguous lot record (`ABSTAIN_AMBIGUOUS_LOT_RECORD`):
   - Duplicate `lotNumber` entries with conflicting `udiDi`, `recallClass`, `parentLotRecallClass`, `deviceRiskClass`, or `sterilizerBatchId`.
3. Incomplete or ambiguous records MUST fail closed and NEVER return `APPROVE_LOT_RELEASE`.
