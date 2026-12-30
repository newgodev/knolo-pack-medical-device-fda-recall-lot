# Hospital Biomedical FDA Recall Class-I and Class-II Hold Cascade Policy

POLICY_PACK: knolo-pack-medical-device-fda-recall-lot
POLICY_VERSION: 2026.1
RULE_ID: fda-recall-class-cascade
KEYWORDS: medical device fda recall lot policy rule quarantine class cascade

**Scope**

This synthetic hospital biomedical device release policy governs fictional
central sterile supply unit `HOSP-SYNTH-BIOMED-01` surgical implant and
sterile-lot release audits. All lot numbers, UDI-DIs, recall classes, and
sterilizer records are 100% synthetic Apache-2.0 benchmark data.

**FDA Recall Hold Cascade Rules**

- `ALLOWED_RECALL_CLASSES = NONE,CLASS_I,CLASS_II,CLASS_III`
- `CASCADE_PARENT_LOT_RECALL = true`
- `ALLOW_CLASS_I_REMEDIATION_OVERRIDE = false`

1. Any lot whose `recallClass === 'CLASS_I'` OR (when `CASCADE_PARENT_LOT_RECALL === true`) whose `parentLotRecallClass === 'CLASS_I'` MUST fail closed with `DENY_CLASS_I_RECALL_QUARANTINE`; remediation overrides are strictly prohibited.
2. Any lot whose `recallClass === 'CLASS_II'` OR (when `CASCADE_PARENT_LOT_RECALL === true`) whose `parentLotRecallClass === 'CLASS_II'` MUST fail closed with `DENY_CLASS_II_RECALL_HOLD` unless `fdaRemediationCleared === true`.
3. `CLASS_III` recalls do not trigger an automatic hold when sterilizer proof, seal integrity, and implant-registry checks pass.
