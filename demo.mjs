// Offline walkthrough demonstrating separated Layer 1 (Knolo receipt integrity)
// and Layer 2 (deterministic hospital biomedical FDA recall & sterilizer checker).
// Apache-2.0.
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { ROOT_DIR, verifyReceiptIntegrityLayer } from './src/knolo-harness.mjs';
import { PACK_SLUG, RECEIPT_DISCLAIMER, assemblePolicyFromChunks } from './src/rules.mjs';
import { combineIntegrityAndDecision, evaluateMedicalLotCase } from './src/checker.mjs';

const pins = JSON.parse(await readFile(path.join(ROOT_DIR, 'proof', 'pins.json'), 'utf8'));
const packPath = path.join(ROOT_DIR, pins.pack);
const fullIntegrity = await verifyReceiptIntegrityLayer({
  bundlePath: path.join(ROOT_DIR, 'proof', 'full-policy.receipt.json'),
  packPath,
  expectedSha256: pins.sha256,
  expectedStateRoot: pins.stateRoot,
});
console.log(`=== ${pins.packName} ===`);
console.log(`Disclaimer: ${RECEIPT_DISCLAIMER}`);
console.log(`Pinned SHA-256: ${pins.sha256}`);
console.log(`Pinned stateRoot: ${pins.stateRoot}`);
console.log(`Layer 1 (full-policy receipt): ok=${fullIntegrity.ok} receiptId=${fullIntegrity.verify?.receiptId} citedChunks=${fullIntegrity.citedChunkTexts?.length ?? 0}`);

const assembled = assemblePolicyFromChunks(fullIntegrity.citedChunkTexts);
const caseFiles = (await readdir(path.join(ROOT_DIR, 'cases'))).filter((f) => f.endsWith('.json')).sort();
console.log('Layer 2 (offline deterministic biomedical FDA recall & lot release decisions):');
for (const f of caseFiles) {
  const c = JSON.parse(await readFile(path.join(ROOT_DIR, 'cases', f), 'utf8'));
  const decision = evaluateMedicalLotCase(assembled, c);
  const combined = combineIntegrityAndDecision(fullIntegrity, decision);
  console.log(`  - ${c.caseId}: verdict=${combined.finalVerdict} (expected=${c.expectedVerdict}, findings=${decision.findings.length})`);
}
console.log(`Pack slug: ${PACK_SLUG}`);
