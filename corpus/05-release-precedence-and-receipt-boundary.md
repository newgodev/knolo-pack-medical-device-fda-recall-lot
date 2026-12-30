# Biomedical Lot Release Verdict Precedence and Receipt Boundary

POLICY_PACK: knolo-pack-medical-device-fda-recall-lot
POLICY_VERSION: 2026.1
RULE_ID: release-boundary
KEYWORDS: medical device fda recall lot policy rule precedence receipt integrity boundary

**Deterministic Verdict Precedence**

- `VERDICT_PRECEDENCE = INTEGRITY_REJECTED,ABSTAIN_INCOMPLETE_POLICY,ABSTAIN_INCOMPLETE_IMPLANT_REGISTRY,ABSTAIN_AMBIGUOUS_LOT_RECORD,ABSTAIN_STALE_RECALL_FEED,DENY_CLASS_I_RECALL_QUARANTINE,DENY_CLASS_II_RECALL_HOLD,DENY_QUARANTINE_LOCK_ACTIVE,DENY_STERILIZER_CYCLE_FAILED,APPROVE_LOT_RELEASE`
- `REQUIRED_RULE_COUNT = 5`

**Receipt Integrity vs Lot Release Approval Boundary**

1. Layer 1 (`knolo receipt verify` and `knolo receipt cite`) verifies cryptographic integrity of the pinned `.knolo` Knowledge Image and query replay bundle only.
2. Layer 2 (the deterministic offline biomedical lot release checker + independent 3,456-state specification oracle) separately evaluates FDA recall cascades, sterilizer proofs, quarantine locks, and implant-registry completeness.
3. A receipt is an integrity check; it does not prove an external claim is true.
