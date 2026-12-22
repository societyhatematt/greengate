// Pure decision logic for the GreenGate crew. Kept separate from crew.mjs
// (the long-running entrypoint) so every claim the dashboard and README make
// is unit-tested here and covered in CI.

export const FLAKE_THRESHOLD = 3; // failures out of 12 reruns = proven flake
export const RERUNS = 12;

export function isProvenFlake(failures, runs = RERUNS, threshold = FLAKE_THRESHOLD) {
  return runs > 0 && failures >= threshold;
}

// Fixer may only touch code when Scout proved the flake AND Gatekeeper
// listed concrete issues AND the step is not already checkpointed.
export function shouldFix({ failures, issues, alreadyFixed }) {
  return !alreadyFixed && issues > 0 && isProvenFlake(failures);
}

// PASS requires BOTH zero issues and a clean verify run. A report that
// ignored test failures was the audit bug; this is the single verdict source.
export function verdict({ issuesAfter, verifyFailures }) {
  return issuesAfter === 0 && verifyFailures === 0 ? 'PASS' : 'HOLD';
}

// Decide what happens to a Tirion attempt. Tirion's own patch is kept only
// when it verifies; the deterministic patch is a labelled fallback, never
// an unconditional overwrite.
export function fixOutcome({ tirionOk, tirionVerified }) {
  if (tirionOk && tirionVerified) return 'tirion';
  if (tirionOk && !tirionVerified) return 'rollback-then-fallback';
  return 'fallback';
}

// Cumulative 6h budget across resumes: elapsed active time is checkpointed,
// a resume spends only what is left instead of resetting the clock.
export function remainingBudget({ budgetMs, elapsedMs }) {
  return Math.max(0, budgetMs - (elapsedMs || 0));
}
export function accrueElapsed(state, segmentStartedAtMs, nowMs) {
  const seg = Math.max(0, nowMs - segmentStartedAtMs);
  return (state.elapsedMs || 0) + seg;
}

export function buildReport(state, generatedAt) {
  const v = verdict({
    issuesAfter: state.gateAfter ?? 1,
    verifyFailures: state.lastVerifyFailures ?? 1,
  });
  return `# GreenGate morning report

Generated: ${generatedAt}
Run started: ${state.startedAt}
Cycles completed: ${state.cycles}
Resumes after interruption: ${state.resumes}
Active shift time checkpointed: ${Math.round((state.elapsedMs || 0) / 60000)} minutes of ${Math.round((state.budgetMs || 21600000) / 60000)} minute budget

## Fixed
${state.fixes.length ? state.fixes.map((f) => '- ' + f).join('\n') : '- Nothing yet'}

## Flaky evidence
- Sample test runs: ${state.flakes.runs}
- Failures observed: ${state.flakes.failures}
- Proven-flake threshold: ${FLAKE_THRESHOLD} failures in ${RERUNS} reruns

## Quality gate
- Issues before: ${state.gateBefore ?? 'pending'}
- Issues after: ${state.gateAfter ?? 'pending'}
- Last verify failures: ${state.lastVerifyFailures ?? 'pending'}
- Verdict: ${v === 'PASS' ? 'PASS, PR-ready patch and report for a human to open' : 'HOLD, do not merge yet'}

## Skipped / risky
- Any fix Tirion could not verify is rolled back and held for a human, or replaced by the labelled deterministic patch only when the flake was proven.
- GreenGate never merges on a guess and does not open PRs itself yet; it leaves a PR-ready patch plus this report.
`;
}
