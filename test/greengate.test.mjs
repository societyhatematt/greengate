import test from 'node:test'; import assert from 'node:assert/strict';
import { writeFileSync, mkdtempSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
import { sonarStyleCheck, FIXED_PRICING, FAULTY_PRICING } from '../src/checks.mjs';
import { isProvenFlake, shouldFix, verdict, fixOutcome, remainingBudget, accrueElapsed, buildReport } from '../src/core.mjs';
const tmp = (src) => { const p = join(mkdtempSync(join(tmpdir(), 'gg-')), 'pricing.js'); writeFileSync(p, src); return p; };
test('faulty seed has the 4 tracked issues, fixed seed has none', () => {
  assert.equal(sonarStyleCheck(tmp(FAULTY_PRICING)).length, 4);
  assert.equal(sonarStyleCheck(tmp(FIXED_PRICING)).length, 0);
});
test('proven flake threshold is 3 of 12', () => {
  assert.equal(isProvenFlake(0), false); assert.equal(isProvenFlake(2), false);
  assert.equal(isProvenFlake(3), true); assert.equal(isProvenFlake(7), true);
});
test('fixer holds below threshold, with no issues, or when checkpointed', () => {
  assert.equal(shouldFix({ failures: 0, issues: 4, alreadyFixed: false }), false);
  assert.equal(shouldFix({ failures: 7, issues: 0, alreadyFixed: false }), false);
  assert.equal(shouldFix({ failures: 7, issues: 4, alreadyFixed: true }), false);
  assert.equal(shouldFix({ failures: 7, issues: 4, alreadyFixed: false }), true);
});
test('verdict PASS requires zero issues AND clean verify', () => {
  assert.equal(verdict({ issuesAfter: 0, verifyFailures: 0 }), 'PASS');
  assert.equal(verdict({ issuesAfter: 0, verifyFailures: 2 }), 'HOLD');
  assert.equal(verdict({ issuesAfter: 1, verifyFailures: 0 }), 'HOLD');
});
test('tirion patch kept only when verified, fallback labelled otherwise', () => {
  assert.equal(fixOutcome({ tirionOk: true, tirionVerified: true }), 'tirion');
  assert.equal(fixOutcome({ tirionOk: true, tirionVerified: false }), 'rollback-then-fallback');
  assert.equal(fixOutcome({ tirionOk: false, tirionVerified: false }), 'fallback');
});
test('budget is cumulative across resumes, never reset', () => {
  assert.equal(remainingBudget({ budgetMs: 21600000, elapsedMs: 3600000 }), 18000000);
  assert.equal(remainingBudget({ budgetMs: 1000, elapsedMs: 5000 }), 0);
  assert.equal(accrueElapsed({ elapsedMs: 1000 }, 5000, 8000), 4000);
});
test('morning report verdict follows verify failures', () => {
  const base = { startedAt: 'x', cycles: 1, resumes: 0, fixes: [], flakes: { runs: 24, failures: 7 }, gateBefore: 4, gateAfter: 0, elapsedMs: 60000, budgetMs: 21600000 };
  assert.match(buildReport({ ...base, lastVerifyFailures: 0 }, 'now'), /Verdict: PASS/);
  assert.match(buildReport({ ...base, lastVerifyFailures: 3 }, 'now'), /Verdict: HOLD/);
});
