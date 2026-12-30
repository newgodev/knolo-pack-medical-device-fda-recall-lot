// Deterministic corpus rule parser and query constants for
// knolo-pack-medical-device-fda-recall-lot.
// Apache-2.0.
import { createHash } from 'node:crypto';
import { safeIsArray } from './safe-input.mjs';

export const PACK_SLUG = 'medical-device-fda-recall-lot';
export const RECEIPT_DISCLAIMER = 'A receipt is an integrity check; it does not prove an external claim is true.';
export const CANONICAL_QUERY = 'medical device fda recall lot policy rule';
export const PARTIAL_QUERY = 'medical device fda recall lot policy rule';
export const REQUIRED_RULE_IDS = [
  'biomed-quarantine-udi',
  'fda-recall-class-cascade',
  'implant-registry-integrity',
  'release-boundary',
  'sterilizer-cycle-proof',
];

export function sha256Hex(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

function parseKv(text, key) {
  const re = new RegExp('`' + key + '\\s*=\\s*([^`\\r\\n]+)`');
  const m = text.match(re);
  return m ? m[1].trim() : null;
}

function parseCsvSet(raw) {
  return new Set((raw || '').split(',').map((s) => s.trim()).filter(Boolean));
}

export function parseRuleChunk(text) {
  if (typeof text !== 'string') throw new Error('Chunk content must be a string');
  const idMatch = text.match(/^RULE_ID:\s*([a-z0-9-]+)\s*$/m);
  const packMatch = text.match(/^POLICY_PACK:\s*([a-z0-9-]+)\s*$/m);
  const verMatch = text.match(/^POLICY_VERSION:\s*([0-9.]+)\s*$/m);
  if (!idMatch || !packMatch || !verMatch) throw new Error('Malformed corpus chunk header');
  const ruleId = idMatch[1];
  const policyPack = packMatch[1];
  const policyVersion = verMatch[1];
  const params = {};

  if (ruleId === 'fda-recall-class-cascade') {
    params.allowedRecallClasses = parseCsvSet(parseKv(text, 'ALLOWED_RECALL_CLASSES'));
    params.cascadeParentRecall = parseKv(text, 'CASCADE_PARENT_LOT_RECALL') === 'true';
    params.allowClassIOverride = parseKv(text, 'ALLOW_CLASS_I_REMEDIATION_OVERRIDE') === 'true';
  } else if (ruleId === 'sterilizer-cycle-proof') {
    params.minSterilizerTempC = Number(parseKv(text, 'MIN_STERILIZER_TEMP_C'));
    params.minSterilizerHoldMin = Number(parseKv(text, 'MIN_STERILIZER_HOLD_MIN'));
    params.requireBioPass = parseKv(text, 'REQUIRE_BIOLOGICAL_INDICATOR_PASS') === 'true';
    params.requireChemPass = parseKv(text, 'REQUIRE_CHEMICAL_INTEGRATOR_PASS') === 'true';
    params.maxShelfLifeDays = Number(parseKv(text, 'MAX_SHELF_LIFE_DAYS'));
  } else if (ruleId === 'biomed-quarantine-udi') {
    params.requireSealIntact = parseKv(text, 'REQUIRE_PACKAGE_SEAL_INTACT') === 'true';
    params.enforceQuarantineLock = parseKv(text, 'ENFORCE_QUARANTINE_TAG_LOCK') === 'true';
    params.maxRecallFeedAgeHours = Number(parseKv(text, 'MAX_RECALL_FEED_AGE_HOURS'));
  } else if (ruleId === 'implant-registry-integrity') {
    params.allowedRiskClasses = parseCsvSet(parseKv(text, 'ALLOWED_DEVICE_RISK_CLASSES'));
    params.requireClassIIIRegistry = parseKv(text, 'REQUIRE_IMPLANT_REGISTRY_FOR_CLASS_III') === 'true';
    params.rejectDuplicateConflicts = parseKv(text, 'REJECT_DUPLICATE_LOT_CONFLICTS') === 'true';
  } else if (ruleId === 'release-boundary') {
    params.verdictPrecedence = (parseKv(text, 'VERDICT_PRECEDENCE') || '').split(',').map((s) => s.trim()).filter(Boolean);
    params.requiredRuleCount = Number(parseKv(text, 'REQUIRED_RULE_COUNT'));
  }
  return { ruleId, policyPack, policyVersion, params };
}

export function assemblePolicyFromChunks(chunkTexts) {
  if (!safeIsArray(chunkTexts)) {
    return { complete: false, retrievedRuleIds: [], missingRuleIds: [...REQUIRED_RULE_IDS], policy: null };
  }
  const byId = new Map();
  for (const text of chunkTexts) {
    const parsed = parseRuleChunk(text);
    byId.set(parsed.ruleId, parsed);
  }
  const retrievedRuleIds = [...byId.keys()].sort();
  const missingRuleIds = REQUIRED_RULE_IDS.filter((id) => !byId.has(id));
  if (missingRuleIds.length > 0) return { complete: false, retrievedRuleIds, missingRuleIds, policy: null };

  return {
    complete: true,
    retrievedRuleIds,
    missingRuleIds: [],
    policy: {
      policyPack: byId.get('fda-recall-class-cascade').policyPack,
      policyVersion: byId.get('fda-recall-class-cascade').policyVersion,
      ...byId.get('fda-recall-class-cascade').params,
      ...byId.get('sterilizer-cycle-proof').params,
      ...byId.get('biomed-quarantine-udi').params,
      ...byId.get('implant-registry-integrity').params,
      verdictPrecedence: byId.get('release-boundary').params.verdictPrecedence,
    },
  };
}
