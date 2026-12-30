// Independent hospital biomedical FDA recall & sterilizer oracle for
// knolo-pack-medical-device-fda-recall-lot. Shares zero code with src/checker.mjs.
// Apache-2.0.
import assert from 'node:assert/strict';

export function oracleVerdict(s) {
  const l = s.lots[0];
  if (l.deviceRiskClass === 'III' && (!l.implantRegistryId || !l.serialTraceable)) {
    return 'ABSTAIN_INCOMPLETE_IMPLANT_REGISTRY';
  }
  if (s.recallFeedAgeHours > 12) return 'ABSTAIN_STALE_RECALL_FEED';
  if (l.recallClass === 'CLASS_I' || l.parentLotRecallClass === 'CLASS_I') {
    return 'DENY_CLASS_I_RECALL_QUARANTINE';
  }
  if ((l.recallClass === 'CLASS_II' || l.parentLotRecallClass === 'CLASS_II') && !l.fdaRemediationCleared) {
    return 'DENY_CLASS_II_RECALL_HOLD';
  }
  if (l.quarantineTagActive || !l.packageSealIntact) {
    return 'DENY_QUARANTINE_LOCK_ACTIVE';
  }
  if (
    l.requiresSterilization &&
    (l.sterilizerTempC < 132 ||
      l.sterilizerHoldMin < 4 ||
      !l.biologicalIndicatorPass ||
      !l.chemicalIntegratorPass ||
      l.daysSinceSterilization > 180)
  ) {
    return 'DENY_STERILIZER_CYCLE_FAILED';
  }
  return 'APPROVE_LOT_RELEASE';
}

export function runExhaustiveOracle(assembledPolicy, evaluateFn) {
  let checked = 0;
  let mismatches = 0;

  const recOpts = ['NONE', 'CLASS_I', 'CLASS_II'];
  const parentRecOpts = ['NONE', 'CLASS_I', 'CLASS_II'];
  const clearedOpts = [false, true];
  const qTagOpts = [false, true];
  const sealOpts = [false, true];
  const tempOpts = [131, 132];
  const bioOpts = [false, true];
  const daysOpts = [180, 181];
  const feedOpts = [12, 13];
  const riskRegOpts = [
    { deviceRiskClass: 'II', implantRegistryId: '', serialTraceable: false },
    { deviceRiskClass: 'III', implantRegistryId: 'REG-900001', serialTraceable: true },
    { deviceRiskClass: 'III', implantRegistryId: '', serialTraceable: true },
  ];

  // 3 * 3 * 2^7 * 3 = 3,456 exhaustive discrete states
  for (const recallClass of recOpts) {
    for (const parentLotRecallClass of parentRecOpts) {
      for (const fdaRemediationCleared of clearedOpts) {
        for (const quarantineTagActive of qTagOpts) {
          for (const packageSealIntact of sealOpts) {
            for (const sterilizerTempC of tempOpts) {
              for (const biologicalIndicatorPass of bioOpts) {
                for (const daysSinceSterilization of daysOpts) {
                  for (const recallFeedAgeHours of feedOpts) {
                    for (const rr of riskRegOpts) {
                      const tc = {
                        caseId: `med-o-${checked}`,
                        facilityId: 'HOSP-SYNTH-BIOMED-01',
                        recallFeedAgeHours,
                        lots: [
                          {
                            lotNumber: 'LOT-Z00001',
                            udiDi: 'UDI-99000001',
                            deviceRiskClass: rr.deviceRiskClass,
                            implantRegistryId: rr.implantRegistryId,
                            serialTraceable: rr.serialTraceable,
                            recallClass,
                            parentLotRecallClass,
                            fdaRemediationCleared,
                            quarantineTagActive,
                            packageSealIntact,
                            requiresSterilization: true,
                            sterilizerBatchId: 'STZ-900',
                            sterilizerTempC,
                            sterilizerHoldMin: 4,
                            biologicalIndicatorPass,
                            chemicalIntegratorPass: true,
                            daysSinceSterilization,
                          },
                        ],
                      };
                      const expected = oracleVerdict(tc);
                      const actual = evaluateFn(assembledPolicy, tc).verdict;
                      if (actual !== expected) mismatches += 1;
                      checked += 1;
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  }

  assert.equal(mismatches, 0, `Oracle found ${mismatches} mismatch(es) across ${checked} states`);
  return { statesChecked: checked, mismatches };
}
