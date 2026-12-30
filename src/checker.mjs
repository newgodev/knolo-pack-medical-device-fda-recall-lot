// Layer 2: Deterministic offline hospital biomedical lot quarantine,
// Class-I/II FDA recall hold cascade, sterilizer-cycle proof, and
// implant-registry completeness checker. Separate from Layer 1 receipt verification.
// Apache-2.0.
import {
  isPlainObjectSafe,
  safeArrayItem,
  safeArrayLength,
  safeBoolean,
  safeGet,
  safeIsArray,
  safeNonEmptyString,
  safeNonNegInt,
  safeString,
} from './safe-input.mjs';
import { RECEIPT_DISCLAIMER } from './rules.mjs';

const LOT_RE = /^LOT-[A-Z0-9]{6}$/;
const UDI_RE = /^UDI-[0-9]{8}$/;
const REG_RE = /^REG-[0-9]{6}$/;

function pickHighestPrecedence(verdicts, precedenceList) {
  let best = 'APPROVE_LOT_RELEASE';
  let bestRank = precedenceList.indexOf(best);
  if (bestRank === -1) bestRank = precedenceList.length;
  for (const v of verdicts) {
    const rank = precedenceList.indexOf(v);
    if (rank !== -1 && rank < bestRank) {
      best = v;
      bestRank = rank;
    }
  }
  return best;
}

export function evaluateMedicalLotCase(assembledPolicy, rawCase) {
  const baseMeta = { layer: 'offline-policy-decision', disclaimer: RECEIPT_DISCLAIMER };

  if (!isPlainObjectSafe(assembledPolicy) || assembledPolicy.complete !== true || !assembledPolicy.policy) {
    const missing = isPlainObjectSafe(assembledPolicy) && safeIsArray(assembledPolicy.missingRuleIds)
      ? assembledPolicy.missingRuleIds : ['unknown-policy-state'];
    return { ...baseMeta, ok: true, verdict: 'ABSTAIN_INCOMPLETE_POLICY', reason: `missing rules: ${missing.join(', ')}`, findings: [] };
  }
  const policy = assembledPolicy.policy;

  if (!isPlainObjectSafe(rawCase)) {
    return { ...baseMeta, ok: false, verdict: 'INVALID_INPUT_REJECTED', reason: 'case-must-be-plain-object', findings: [] };
  }

  const rCaseId = safeGet(rawCase, 'caseId');
  const rFeedAge = safeGet(rawCase, 'recallFeedAgeHours');
  const rLots = safeGet(rawCase, 'lots');
  if (!rCaseId.ok || !rFeedAge.ok || !rLots.ok) {
    return { ...baseMeta, ok: false, verdict: 'INVALID_INPUT_REJECTED', reason: 'missing-or-throwing-top-level-field', findings: [] };
  }

  const caseId = safeNonEmptyString(rCaseId.value);
  const feedAge = safeNonNegInt(rFeedAge.value);
  if (!caseId.ok || !feedAge.ok) {
    return { ...baseMeta, ok: false, verdict: 'INVALID_INPUT_REJECTED', reason: 'invalid-top-level-parameters', findings: [] };
  }

  const lotsLen = safeArrayLength(rLots.value);
  if (!lotsLen.ok) {
    return { ...baseMeta, ok: false, verdict: 'INVALID_INPUT_REJECTED', reason: `lots:${lotsLen.reason}`, findings: [] };
  }

  const findings = [];
  const verdicts = [];

  if (lotsLen.length === 0) {
    verdicts.push('ABSTAIN_INCOMPLETE_IMPLANT_REGISTRY');
    findings.push({ kind: 'incomplete', detail: 'empty-lots' });
  }

  const parsed = [];
  const byLot = new Map();

  for (let i = 0; i < lotsLen.length; i += 1) {
    const item = safeArrayItem(rLots.value, i, lotsLen.length);
    if (!item.ok || !isPlainObjectSafe(item.value)) {
      return { ...baseMeta, ok: false, verdict: 'INVALID_INPUT_REJECTED', reason: `lots[${i}]:invalid-object`, findings: [] };
    }
    const lf = {
      lotNumber: safeGet(item.value, 'lotNumber'),
      udiDi: safeGet(item.value, 'udiDi'),
      deviceRiskClass: safeGet(item.value, 'deviceRiskClass'),
      implantRegistryId: safeGet(item.value, 'implantRegistryId'),
      serialTraceable: safeGet(item.value, 'serialTraceable'),
      recallClass: safeGet(item.value, 'recallClass'),
      parentLotRecallClass: safeGet(item.value, 'parentLotRecallClass'),
      fdaRemediationCleared: safeGet(item.value, 'fdaRemediationCleared'),
      quarantineTagActive: safeGet(item.value, 'quarantineTagActive'),
      packageSealIntact: safeGet(item.value, 'packageSealIntact'),
      requiresSterilization: safeGet(item.value, 'requiresSterilization'),
      sterilizerBatchId: safeGet(item.value, 'sterilizerBatchId'),
      sterilizerTempC: safeGet(item.value, 'sterilizerTempC'),
      sterilizerHoldMin: safeGet(item.value, 'sterilizerHoldMin'),
      biologicalIndicatorPass: safeGet(item.value, 'biologicalIndicatorPass'),
      chemicalIntegratorPass: safeGet(item.value, 'chemicalIntegratorPass'),
      daysSinceSterilization: safeGet(item.value, 'daysSinceSterilization'),
    };
    for (const [k, r] of Object.entries(lf)) {
      if (!r.ok) {
        return { ...baseMeta, ok: false, verdict: 'INVALID_INPUT_REJECTED', reason: `lots[${i}]:missing-or-throwing:${k}`, findings: [] };
      }
    }

    const lotNo = safeString(lf.lotNumber.value);
    const udi = safeString(lf.udiDi.value);
    const risk = safeString(lf.deviceRiskClass.value);
    const regId = safeString(lf.implantRegistryId.value);
    const traceable = safeBoolean(lf.serialTraceable.value);
    const rec = safeString(lf.recallClass.value);
    const parentRec = safeString(lf.parentLotRecallClass.value);
    const cleared = safeBoolean(lf.fdaRemediationCleared.value);
    const qTag = safeBoolean(lf.quarantineTagActive.value);
    const seal = safeBoolean(lf.packageSealIntact.value);
    const reqSter = safeBoolean(lf.requiresSterilization.value);
    const stBatch = safeString(lf.sterilizerBatchId.value);
    const tempC = safeNonNegInt(lf.sterilizerTempC.value);
    const holdMin = safeNonNegInt(lf.sterilizerHoldMin.value);
    const bioPass = safeBoolean(lf.biologicalIndicatorPass.value);
    const chemPass = safeBoolean(lf.chemicalIntegratorPass.value);
    const shelfDays = safeNonNegInt(lf.daysSinceSterilization.value);

    if (
      !lotNo.ok || !udi.ok || !risk.ok || !regId.ok || !traceable.ok ||
      !rec.ok || !parentRec.ok || !cleared.ok || !qTag.ok || !seal.ok ||
      !reqSter.ok || !stBatch.ok || !tempC.ok || !holdMin.ok ||
      !bioPass.ok || !chemPass.ok || !shelfDays.ok
    ) {
      return { ...baseMeta, ok: false, verdict: 'INVALID_INPUT_REJECTED', reason: `lots[${i}]:invalid-field-types`, findings: [] };
    }

    if (!LOT_RE.test(lotNo.value)) {
      verdicts.push('ABSTAIN_INCOMPLETE_IMPLANT_REGISTRY');
      findings.push({ kind: 'incomplete', detail: `invalid-lotNumber:${lotNo.value}` });
    }
    if (!UDI_RE.test(udi.value)) {
      verdicts.push('ABSTAIN_INCOMPLETE_IMPLANT_REGISTRY');
      findings.push({ kind: 'incomplete', detail: `${lotNo.value}:invalid-udiDi:${udi.value}` });
    }
    if (!policy.allowedRiskClasses.has(risk.value)) {
      verdicts.push('ABSTAIN_INCOMPLETE_IMPLANT_REGISTRY');
      findings.push({ kind: 'incomplete', detail: `${lotNo.value}:unknown-riskClass:${risk.value}` });
    }
    if (!policy.allowedRecallClasses.has(rec.value)) {
      verdicts.push('ABSTAIN_INCOMPLETE_IMPLANT_REGISTRY');
      findings.push({ kind: 'incomplete', detail: `${lotNo.value}:unknown-recallClass:${rec.value}` });
    }
    if (!policy.allowedRecallClasses.has(parentRec.value)) {
      verdicts.push('ABSTAIN_INCOMPLETE_IMPLANT_REGISTRY');
      findings.push({ kind: 'incomplete', detail: `${lotNo.value}:unknown-parentLotRecallClass:${parentRec.value}` });
    }
    if (
      policy.requireClassIIIRegistry &&
      risk.value === 'III' &&
      (!REG_RE.test(regId.value) || !traceable.value)
    ) {
      verdicts.push('ABSTAIN_INCOMPLETE_IMPLANT_REGISTRY');
      findings.push({ kind: 'incomplete', detail: `${lotNo.value}:class-iii-missing-implant-registry-or-serial` });
    }

    const row = {
      lotNumber: lotNo.value,
      udiDi: udi.value,
      deviceRiskClass: risk.value,
      implantRegistryId: regId.value,
      serialTraceable: traceable.value,
      recallClass: rec.value,
      parentLotRecallClass: parentRec.value,
      fdaRemediationCleared: cleared.value,
      quarantineTagActive: qTag.value,
      packageSealIntact: seal.value,
      requiresSterilization: reqSter.value,
      sterilizerBatchId: stBatch.value,
      sterilizerTempC: tempC.value,
      sterilizerHoldMin: holdMin.value,
      biologicalIndicatorPass: bioPass.value,
      chemicalIntegratorPass: chemPass.value,
      daysSinceSterilization: shelfDays.value,
    };

    if (policy.rejectDuplicateConflicts && byLot.has(row.lotNumber)) {
      const prev = byLot.get(row.lotNumber);
      if (
        prev.udiDi !== row.udiDi ||
        prev.recallClass !== row.recallClass ||
        prev.parentLotRecallClass !== row.parentLotRecallClass ||
        prev.deviceRiskClass !== row.deviceRiskClass ||
        prev.sterilizerBatchId !== row.sterilizerBatchId
      ) {
        verdicts.push('ABSTAIN_AMBIGUOUS_LOT_RECORD');
        findings.push({ kind: 'ambiguous', detail: `conflicting-duplicate-lot:${row.lotNumber}` });
      }
    } else {
      byLot.set(row.lotNumber, row);
    }
    parsed.push(row);
  }

  const registryVerdict = pickHighestPrecedence(verdicts, policy.verdictPrecedence);
  if (registryVerdict.startsWith('ABSTAIN_')) {
    return { ...baseMeta, ok: true, caseId: caseId.value, verdict: registryVerdict, reason: `fail-closed on ${findings.length} registry defect(s)`, findings };
  }

  if (feedAge.value > policy.maxRecallFeedAgeHours) {
    return {
      ...baseMeta,
      ok: true,
      caseId: caseId.value,
      verdict: 'ABSTAIN_STALE_RECALL_FEED',
      reason: `recallFeedAgeHours=${feedAge.value}>${policy.maxRecallFeedAgeHours}`,
      findings: [{ kind: 'stale-feed', detail: `age=${feedAge.value}` }],
    };
  }

  for (const l of parsed) {
    const hasClassI =
      l.recallClass === 'CLASS_I' ||
      (policy.cascadeParentRecall && l.parentLotRecallClass === 'CLASS_I');
    if (hasClassI && !policy.allowClassIOverride) {
      verdicts.push('DENY_CLASS_I_RECALL_QUARANTINE');
      findings.push({ kind: 'class-i-recall', detail: `${l.lotNumber}:recall=${l.recallClass}:parent=${l.parentLotRecallClass}` });
    }

    const hasClassII =
      l.recallClass === 'CLASS_II' ||
      (policy.cascadeParentRecall && l.parentLotRecallClass === 'CLASS_II');
    if (hasClassII && !l.fdaRemediationCleared) {
      verdicts.push('DENY_CLASS_II_RECALL_HOLD');
      findings.push({ kind: 'class-ii-recall', detail: `${l.lotNumber}:recall=${l.recallClass}:parent=${l.parentLotRecallClass}` });
    }

    if (
      (policy.enforceQuarantineLock && l.quarantineTagActive) ||
      (policy.requireSealIntact && !l.packageSealIntact)
    ) {
      verdicts.push('DENY_QUARANTINE_LOCK_ACTIVE');
      findings.push({ kind: 'quarantine', detail: `${l.lotNumber}:tag=${l.quarantineTagActive}:seal=${l.packageSealIntact}` });
    }

    if (l.requiresSterilization) {
      const sterFail =
        l.sterilizerTempC < policy.minSterilizerTempC ||
        l.sterilizerHoldMin < policy.minSterilizerHoldMin ||
        (policy.requireBioPass && !l.biologicalIndicatorPass) ||
        (policy.requireChemPass && !l.chemicalIntegratorPass) ||
        l.daysSinceSterilization > policy.maxShelfLifeDays;
      if (sterFail) {
        verdicts.push('DENY_STERILIZER_CYCLE_FAILED');
        findings.push({
          kind: 'sterilizer',
          detail: `${l.lotNumber}:temp=${l.sterilizerTempC}:hold=${l.sterilizerHoldMin}:bio=${l.biologicalIndicatorPass}:chem=${l.chemicalIntegratorPass}:days=${l.daysSinceSterilization}`,
        });
      }
    }
  }

  const finalVerdict = pickHighestPrecedence(verdicts, policy.verdictPrecedence);
  return {
    ...baseMeta,
    ok: true,
    caseId: caseId.value,
    verdict: finalVerdict,
    reason: findings.length === 0 ? 'lot-release-approved' : `${findings.length} lot release hold(s)`,
    findings,
  };
}

export function combineIntegrityAndDecision(receiptCheck, policyDecision) {
  if (!isPlainObjectSafe(receiptCheck) || receiptCheck.ok !== true) {
    return { ok: false, finalVerdict: 'INTEGRITY_REJECTED', receiptCheck, policyDecision: null, disclaimer: RECEIPT_DISCLAIMER };
  }
  return { ok: policyDecision.ok, finalVerdict: policyDecision.verdict, receiptCheck, policyDecision, disclaimer: RECEIPT_DISCLAIMER };
}
