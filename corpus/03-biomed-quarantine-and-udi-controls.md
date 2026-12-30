# Biomedical Quarantine Lock, Seal Integrity, and Recall Feed Freshness Policy

POLICY_PACK: knolo-pack-medical-device-fda-recall-lot
POLICY_VERSION: 2026.1
RULE_ID: biomed-quarantine-udi
KEYWORDS: medical device fda recall lot policy rule quarantine seal udi freshness

**Quarantine Lock and Recall Feed Freshness**

- `REQUIRE_PACKAGE_SEAL_INTACT = true`
- `ENFORCE_QUARANTINE_TAG_LOCK = true`
- `MAX_RECALL_FEED_AGE_HOURS = 12`

1. If `recallFeedAgeHours > 12`, the offline checker MUST fail closed with `ABSTAIN_STALE_RECALL_FEED` because the hospital recall cache is stale.
2. Any lot with `quarantineTagActive === true` OR `packageSealIntact !== true` MUST fail closed with `DENY_QUARANTINE_LOCK_ACTIVE`.
