# Knolo Medical Device FDA Recall Lot Quarantine & Sterilizer Proof Pack

`knolo-pack-medical-device-fda-recall-lot` is a standalone, offline-reproducible **Apache-2.0** Knolo Knowledge Image showcase pack (References `HiveForensics-AI/knolo-core#294`, Lane 3).

Synthetic hospital biomedical lot quarantine, Class-I/II FDA recall hold cascade, sterilizer-cycle proof, and incomplete implant-registry fail-closed Knowledge Image pack with separated receipt integrity verification, independent 3,456-state specification oracle, and explicit incomplete/ambiguous lot-record fail-closed negative cases.

> **Integrity vs. Claim Notice:** A receipt is an integrity check; it does not prove an external claim is true.

## Key Properties

- Separates Layer 1 (`knolo receipt verify` / `cite` + pinned `.knolo` V5 Knowledge Image SHA-256 & `stateRoot`) from Layer 2 (offline hospital biomedical lot release & quarantine checker).
- Includes a completely independent specification oracle (`src/oracle.mjs`, zero shared code with `src/checker.mjs`) exhaustively cross-checking **3,456 discrete biomedical lot release states** with **0 mismatches**.
- Enforces non-overridable Class-I recall quarantine, parent-lot Class-I/II recall hold cascades, quarantine-tag and sterile package-seal locks, sterilizer temperature/hold-time/biological-indicator/chemical-integrator/shelf-life proofs, stale FDA recall feed fail-closed (`negative-stale-fda-recall-feed`), incomplete Class-III implant-registry fail-closed (`negative-incomplete-class-iii-implant-registry`), and conflicting duplicate lot records (`negative-ambiguous-duplicate-lot-record`).
- Captures a **separate Knolo receipt per search** (`proof/full-policy.receipt.json` vs `proof/partial-policy.receipt.json`) proving that a valid partial receipt (`limit: 2`) still abstains (`ABSTAIN_INCOMPLETE_POLICY`).
- **100% Pure ASCII** and **zero `Object.prototype` mutation** (verified under `Object.freeze(Object.prototype)` and Real-Node-20 `DOMException` simulation).
- **Zero network / zero live LLM dependency**: builds, mounts via `@knolo/mcp@0.2.7` stdio, exports redacted receipts via `@knolo/cli@6.2.14`, verifies, cites, and runs all offline checker + oracle tests cleanly on Node 20 and Node 22.
- **Zero secrets and zero private scopes**: built with `@knolo/box@0.1.4` (`files` scope only, `--license Apache-2.0`, `findings: []`, `overrides: []`, never passing `--allow-private`) and validated with `@knolo/core@6.2.8` `checkKnowledgePublishV5`.

## Pinned Knowledge Image (`Apache-2.0`)

| Property | Value |
| --- | --- |
| Repository | `https://github.com/newgodev/knolo-pack-medical-device-fda-recall-lot` |
| License | `Apache-2.0` |
| Image Path | `proof/medical-device-fda-recall-lot.knolo` |
| Format | Knolo V5 Knowledge Image (`.v5` / `.knolo`) |
| `byteSha256` | `b114e199cf33b0b7593bc793c8fd4c015fe15746e0fbae0ca326947386186f48` |
| `stateRoot` | `sha256-fab457052f1f49ad09239b914db34bc3f29fb532e711632faa2bbcdf9046e5c7` |
| Size / Chunks | `10445` bytes / `5` atomic chunks (`scopes: ["files"]`) |
| Independent Oracle | `3456` discrete states cross-checked, `0` mismatches |
| Pinned Tooling | `@knolo/cli@6.2.14`, `@knolo/box@0.1.4`, `@knolo/core@6.2.8`, `@knolo/mcp@0.2.7` |
| Publish Audit | `findings: []`, `overrides: []`, `allowPrivateUsed: false` |

## Synthetic Corpus (`corpus/`)

All facility IDs, lot numbers, UDI-DIs, recall classes, and sterilizer batch logs in this repository are 100% synthetic benchmark data created for this Apache-2.0 pack.

| File | `RULE_ID` | Summary |
| --- | --- | --- |
| `corpus/01-fda-recall-class-cascade.md` | `fda-recall-class-cascade` | Non-overridable Class-I quarantine and direct/parent-lot Class-II recall hold cascade unless FDA remediation is cleared. |
| `corpus/02-sterilizer-cycle-proof.md` | `sterilizer-cycle-proof` | Sterilizer minimum temperature (>= 132 C), hold time (>= 4 min), biological/chemical indicator pass, and 180-day shelf-life cap. |
| `corpus/03-biomed-quarantine-and-udi-controls.md` | `biomed-quarantine-udi` | 12-hour FDA recall feed freshness ceiling, active quarantine-tag enforcement, and package-seal integrity lock. |
| `corpus/04-implant-registry-completeness.md` | `implant-registry-integrity` | Fail-closed abstention on invalid lot/UDI formats, missing Class-III implant registry ID or serial traceability, and conflicting duplicate lot entries. |
| `corpus/05-release-precedence-and-receipt-boundary.md` | `release-boundary` | Deterministic verdict precedence and Layer 1 receipt integrity vs Layer 2 lot release approval boundary. |

## Architecture: Layer 1 (Receipt Integrity) vs. Layer 2 (Offline Policy Checker & Oracle)

1. **Layer 1 (`src/knolo-harness.mjs`):** Verifies the `.knolo` image's pinned `byteSha256` and `stateRoot`, executes `knolo receipt verify` and `knolo receipt cite` via `@knolo/cli@6.2.14`, and decodes cited chunks using fatal UTF-8 validation. Any tampered image byte, tampered receipt digest, or mismatched pin fails closed (`INTEGRITY_REJECTED`).
2. **Layer 2 (`src/checker.mjs`, `src/oracle.mjs`, `src/safe-input.mjs`):** Independently parses cited rules (`src/rules.mjs`), evaluates synthetic lot release cases deterministically, and exhaustively cross-checks `3456` discrete states against a zero-shared-code specification oracle (`src/oracle.mjs`). All untrusted inputs pass defensive `try/catch` guards rejecting `-0`, `NaN`, `Infinity`, revoked `Proxy`, prototype-stripped `DOMException` (`null` and `Object.prototype`), `WeakRef`, `FinalizationRegistry`, `Symbol.toStringTag`, throwing getters/`.length` Proxies, sparse arrays, and `__proto__` keys with zero `Object.prototype` mutation.
3. **Partial-Retrieval Proof:** Querying with `limit: 2` (`proof/partial-policy.receipt.json`, distinct `receiptId`) yields a cryptographically valid Knolo receipt (`verify.ok === true`), yet Layer 2 returns **`ABSTAIN_INCOMPLETE_POLICY`** because required rules `biomed-quarantine-udi, implant-registry-integrity, sterilizer-cycle-proof` were omitted. A receipt is an integrity check; it does not prove an external claim is true.

## Quickstart & Offline Verification

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run demo
npm test
npm run verify
```

To rebuild the `.knolo` image and proof artifacts from scratch:

```sh
npm run build
npm run verify
```

## Recorded `knolo receipt verify` and `knolo receipt cite` Output (`@knolo/cli@6.2.14`)

```sh
node node_modules/@knolo/cli/bin/knolo.mjs receipt verify proof/full-policy.receipt.json --pack proof/medical-device-fda-recall-lot.knolo
```

```json
{
  "ok": true,
  "version": "knolo-receipt-bundle-v1",
  "type": "openclaw-knolo-query-v1",
  "receiptId": "qr_21752701223e4a9192660841",
  "byteSha256": "b114e199cf33b0b7593bc793c8fd4c015fe15746e0fbae0ca326947386186f48",
  "stateRoot": "sha256-fab457052f1f49ad09239b914db34bc3f29fb532e711632faa2bbcdf9046e5c7",
  "principal": "box:reader",
  "redactedCaller": true,
  "integrity": "record-and-replay",
  "decision": "allow"
}
```

```sh
node node_modules/@knolo/cli/bin/knolo.mjs receipt cite proof/full-policy.receipt.json --pack proof/medical-device-fda-recall-lot.knolo
```

```json
{
  "version": "knolo-verified-answer-v1",
  "bundleSha256": "sha256-0db078c6fd1c75777cab3be245ca19e7729393c67170ad1a993d9cfb7792e93d",
  "pack": {
    "byteSha256": "b114e199cf33b0b7593bc793c8fd4c015fe15746e0fbae0ca326947386186f48",
    "stateRoot": "sha256-fab457052f1f49ad09239b914db34bc3f29fb532e711632faa2bbcdf9046e5c7"
  }
}
```

## Synthetic Case Evaluation Summary (Layer 2 Offline Checker)

| Case ID | Expected Verdict | Actual Verdict | Layer 1 Receipt OK | Findings |
| --- | --- | --- | --- | ---: |
| `approved-sterile-implant-lot-release` | `APPROVE_LOT_RELEASE` | `APPROVE_LOT_RELEASE` | `True` | 0 |
| `deny-class-i-recall-override-blocked` | `DENY_CLASS_I_RECALL_QUARANTINE` | `DENY_CLASS_I_RECALL_QUARANTINE` | `True` | 1 |
| `deny-class-ii-parent-lot-recall-cascade` | `DENY_CLASS_II_RECALL_HOLD` | `DENY_CLASS_II_RECALL_HOLD` | `True` | 1 |
| `deny-quarantine-seal-breach` | `DENY_QUARANTINE_LOCK_ACTIVE` | `DENY_QUARANTINE_LOCK_ACTIVE` | `True` | 1 |
| `deny-sterilizer-biological-indicator-fail` | `DENY_STERILIZER_CYCLE_FAILED` | `DENY_STERILIZER_CYCLE_FAILED` | `True` | 1 |
| `negative-ambiguous-duplicate-lot-record` | `ABSTAIN_AMBIGUOUS_LOT_RECORD` | `ABSTAIN_AMBIGUOUS_LOT_RECORD` | `True` | 1 |
| `negative-incomplete-class-iii-implant-registry` | `ABSTAIN_INCOMPLETE_IMPLANT_REGISTRY` | `ABSTAIN_INCOMPLETE_IMPLANT_REGISTRY` | `True` | 1 |
| `negative-stale-fda-recall-feed` | `ABSTAIN_STALE_RECALL_FEED` | `ABSTAIN_STALE_RECALL_FEED` | `True` | 1 |

## License, Entrant & AI Disclosure

- **License:** Apache License 2.0 (see [`LICENSE`](LICENSE)).
- **Entrant & Disclosure:** Human entrant `@newgodev` confirms authorship/right to contribute all original synthetic corpus documents, code, and Knowledge Image artifacts in this repository under Apache-2.0 and stands behind this submission. Disclosed AI coding and verification assistance was used during development and testing; all Knowledge Image builds, receipt verifications, citations, tamper checks, oracle sweeps, and offline checker runs were executed and verified locally.
- **Boundary Statement:** A receipt is an integrity check; it does not prove an external claim is true.
