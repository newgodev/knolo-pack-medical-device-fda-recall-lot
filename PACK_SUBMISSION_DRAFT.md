## Lane 3 Showcase Pack Submission: `knolo-pack-medical-device-fda-recall-lot` (Apache-2.0, Part of #294)

- **Repository:** https://github.com/newgodev/knolo-pack-medical-device-fda-recall-lot
- **License:** Apache-2.0 (`LICENSE` included; `knolo-box export --license Apache-2.0`, `findings: []`, `overrides: []`, `scopes: ["files"]`, never `--allow-private`)
- **Pinned Knowledge Image:** `proof/medical-device-fda-recall-lot.knolo` (`10445` bytes, `5` chunks, Knolo V5 `.v5`/`.knolo`, byte-identical deterministic rebuild verified)
- **Pinned `byteSha256`:** `b114e199cf33b0b7593bc793c8fd4c015fe15746e0fbae0ca326947386186f48`
- **Pinned `stateRoot`:** `sha256-fab457052f1f49ad09239b914db34bc3f29fb532e711632faa2bbcdf9046e5c7`
- **Independent Specification Oracle:** `3456` discrete lot release states cross-checked (`0` mismatches)
- **Separate Receipts per Search:** `proof/full-policy.receipt.json` (`qr_21752701223e4a9192660841`) and `proof/partial-policy.receipt.json` (`qr_a6d720afd840432cbca8655c`)
- **Pinned Packages:** `@knolo/cli@6.2.14`, `@knolo/box@0.1.4`, `@knolo/core@6.2.8`, `@knolo/mcp@0.2.7`
- **CI Workflow:** `.github/workflows/ci.yml` (Node 20 & Node 22 matrix running `npm ci --ignore-scripts --no-audit --no-fund`, `npm run demo`, `npm test`, and `npm run verify`; live GitHub Actions run URL to be added upon publication)

### What This Pack Demonstrates

Synthetic hospital biomedical lot quarantine, Class-I/II FDA recall hold cascade, sterilizer-cycle proof, and incomplete implant-registry fail-closed Knowledge Image pack with separated receipt integrity verification, independent 3,456-state specification oracle, and explicit incomplete/ambiguous lot-record fail-closed negative cases.

- Separates Layer 1 (`knolo receipt verify` / `cite` + pinned `.knolo` SHA-256 & `stateRoot`) from Layer 2 (offline hospital biomedical lot release checker).
- Includes a completely independent specification oracle (`src/oracle.mjs`, zero shared code with `src/checker.mjs`) exhaustively cross-checking **3,456 discrete lot release states** with **0 mismatches**.
- Verifies non-overridable Class-I quarantine, parent-lot Class-II recall hold cascades, sterilizer biological/chemical/temp/hold/shelf-life proofs, stale recall-feed fail-closed (`negative-stale-fda-recall-feed`), incomplete Class-III implant-registry fail-closed (`negative-incomplete-class-iii-implant-registry`), conflicting duplicate lot records (`negative-ambiguous-duplicate-lot-record`), valid partial-receipt (`limit: 2`) -> `ABSTAIN_INCOMPLETE_POLICY`, tampered receipts/packs (`INTEGRITY_REJECTED`), and full adversarial input guards (incl. stripped `DOMException` on `null` & `Object.prototype` and `Object.freeze(Object.prototype)`).

> **Receipt vs. Claim Boundary:** A receipt is an integrity check; it does not prove an external claim is true.

### Local `knolo receipt verify` Output (`@knolo/cli@6.2.14`)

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

### Local `knolo receipt cite` Output (`@knolo/cli@6.2.14`)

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

### Offline Checker, Independent Oracle & Negative Test Results

- `npm test` (`node --test test.mjs`): **6/6 tests pass (0 fail, 0 skipped)** on Node 22, `Object.freeze(Object.prototype)`, and Real-Node-20 `DOMException` simulation.
- `npm run verify`: `pureAscii: true`, `findingsCount: 0`, `byteIdenticalRebuild: true`, `tamperedReceiptRejected: true`, `tamperedPackRejected: true`, `casesVerified: 8`, `oracleStatesChecked: 3456`.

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

### Entrant, License & AI Disclosure

I (`@newgodev`) am the human entrant, confirm the right to contribute all original synthetic corpus documents, code, and Knowledge Image artifacts under **Apache-2.0**, and stand behind this submission (References #294). Disclosed AI coding and verification assistance was used during development and testing; all builds, `knolo receipt verify`, `knolo receipt cite`, tamper checks, oracle sweeps, and offline tests were run and verified locally. A receipt is an integrity check; it does not prove an external claim is true.
