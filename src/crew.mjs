import { createOmega, InMemoryMemoryStore, EchoModelProvider } from '@future-agi/omega-core';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { sonarStyleCheck, FIXED_PRICING } from './checks.mjs';
import { shouldFix, verdict, fixOutcome, remainingBudget, accrueElapsed, buildReport, FLAKE_THRESHOLD, RERUNS } from './core.mjs';
const exec = promisify(execFile);
const ROOT = new URL('..', import.meta.url).pathname;
const RUNS = process.env.GREENGATE_RUNS_DIR || ROOT + 'runs/';
mkdirSync(RUNS, { recursive: true });
const LOG = RUNS + 'night-shift.log', STATE = RUNS + 'state.json', REPORT = RUNS + 'morning-report.md';
const TARGET = process.env.GREENGATE_TARGET || ROOT + 'sample/src/pricing.js';
const TEST = process.env.GREENGATE_TEST || 'sample/test/pricing.test.mjs';
const BUDGET = Number(process.env.GREENGATE_DURATION_MS || 6 * 60 * 60 * 1000);
const INTERVAL = Number(process.env.GREENGATE_INTERVAL_MS || 2 * 60 * 1000);
const now = () => new Date().toISOString();
function log(agent, msg) { const line = `[${now()}] [${agent}] ${msg}`; appendFileSync(LOG, line + '\n'); console.log(line); }
function loadState() {
  if (existsSync(STATE)) { try { return JSON.parse(readFileSync(STATE, 'utf8')); } catch {} }
  return { startedAt: now(), cycles: 0, steps: {}, fixes: [], flakes: { runs: 0, failures: 0 }, gateBefore: null, gateAfter: null, resumes: 0, elapsedMs: 0, budgetMs: BUDGET, lastVerifyFailures: null, lastCycleAt: null };
}
const state = loadState();
state.budgetMs = BUDGET;
if (state.elapsedMs === undefined) state.elapsedMs = Math.min(BUDGET, state.cycles * INTERVAL); // legacy checkpoint estimate
const segmentStart = Date.now();
if (state.cycles > 0 || Object.keys(state.steps).length) { state.resumes++; log('Omega', `Resumed from checkpoint: cycle=${state.cycles} steps=${Object.keys(state.steps).join(',') || 'none'} resume#${state.resumes}. Finished work will not be redone. Budget remaining ${Math.round(remainingBudget({ budgetMs: BUDGET, elapsedMs: state.elapsedMs }) / 60000)}min of ${Math.round(BUDGET / 60000)}min cumulative.`); }
const save = () => { state.elapsedMs = accrueElapsed({ elapsedMs: state.elapsedMsBase ?? state.elapsedMs }, segmentStart, Date.now()); writeFileSync(STATE + '.tmp', JSON.stringify(state, null, 2)); renameSync(STATE + '.tmp', STATE); };
state.elapsedMsBase = state.elapsedMs;
// Omega orchestrates the four agents and records a trace per turn. The
// provider is Echo: no LLM reasoning is claimed for Scout/Gatekeeper/
// Reporter, they run deterministic tools. The one model-backed step is
// Fixer calling Tirion (GitHub Copilot provider) headlessly.
const app = createOmega({ providers: [new EchoModelProvider()], memory: new InMemoryMemoryStore(),
  agents: [
    { id: 'scout', name: 'Scout', instructions: 'Rerun tests, detect flaky failures with evidence.', model: 'echo' },
    { id: 'fixer', name: 'Fixer', instructions: 'Route only proven-safe fixes through Tirion, never guess.', model: 'echo' },
    { id: 'gatekeeper', name: 'Gatekeeper', instructions: 'PASS only if tests pass and quality issues reach zero.', model: 'echo' },
    { id: 'reporter', name: 'Reporter', instructions: 'Write an honest morning report: fixed, skipped, risky.', model: 'echo' },
  ], defaultAgent: 'scout' });
async function agentTurn(id, input) { const out = await app.run(id, { input }); log('Omega', `${id} turn ${out.id} trace ${out.traceId}`); return out; }
async function runSampleTests(times = RERUNS) {
  let failures = 0;
  for (let i = 0; i < times; i++) {
    try { await exec('node', ['--test', TEST], { cwd: ROOT, timeout: 30000 }); }
    catch { failures++; }
  }
  return { runs: times, failures };
}
async function tryTirion(prompt) {
  const bin = process.env.TIRION_BIN || (process.env.HOME + '/.local/bin/tirion');
  if (!existsSync(bin)) return { ok: false, reason: 'tirion binary not found' };
  try {
    const { stdout, stderr } = await exec(bin, ['--build-provider-profile', 'github_copilot', '--build-base-model', 'gpt-4.1', '--prompt', prompt], { cwd: ROOT, timeout: 180000, maxBuffer: 2_000_000 });
    appendFileSync(RUNS + 'tirion.log', `[${now()}] ${prompt}\n${stdout}\n${stderr}\n`);
    return { ok: true, out: (stdout + stderr).slice(0, 500) };
  } catch (e) {
    appendFileSync(RUNS + 'tirion.log', `[${now()}] ${prompt}\nERROR ${e.message}\n${e.stdout || ''}\n${e.stderr || ''}\n`);
    return { ok: false, reason: String(e.stdout || e.stderr || e.message).slice(0, 500) };
  }
}
function report() { const md = buildReport(state, now()); writeFileSync(REPORT, md); return md; }
async function cycle() {
  state.cycles++; const c = state.cycles; state.lastCycleAt = now(); log('Omega', `Cycle ${c} started`);
  await agentTurn('scout', `Cycle ${c}: rerun sample tests and report flaky evidence`);
  const t = await runSampleTests(); state.flakes.runs += t.runs; state.flakes.failures += t.failures;
  log('Scout', `sample tests ${t.runs - t.failures}/${t.runs} passed, failures=${t.failures} cumulativeFailures=${state.flakes.failures} threshold=${FLAKE_THRESHOLD}`);
  const issues = sonarStyleCheck(TARGET);
  if (state.gateBefore === null) state.gateBefore = issues.length;
  log('Gatekeeper', `Sonar-style issues in sample: ${issues.length} ${issues.map(i => i.rule + '@' + i.line).join(' ') || 'none'}`);
  if (shouldFix({ failures: t.failures, issues: issues.length, alreadyFixed: !!state.steps.fixPricing })) {
    await agentTurn('fixer', 'Fix var, loose equality and Math.random jitter in the sample pricing file only');
    const before = readFileSync(TARGET, 'utf8');
    const tirion = await tryTirion(`In ${TARGET} only: replace var with let, loose equality with strict equality, and remove Math.random jitter so discountedTotal is deterministic. Keep exports identical.`);
    let tirionVerified = false;
    if (tirion.ok) {
      const check = sonarStyleCheck(TARGET);
      const quick = await runSampleTests();
      state.flakes.runs += quick.runs; state.flakes.failures += quick.failures;
      tirionVerified = check.length === 0 && quick.failures === 0;
      log('Fixer', `Tirion session completed, verified=${tirionVerified} issues=${check.length} verifyFailures=${quick.failures}`);
    } else {
      log('Fixer', 'Tirion unavailable: ' + tirion.reason.replace(/\n/g, ' ').slice(0, 220));
    }
    const outcome = fixOutcome({ tirionOk: tirion.ok, tirionVerified });
    if (outcome === 'tirion') {
      log('Fixer', 'Kept Tirion patch: it verified clean, no overwrite');
      state.fixes.push('sample pricing: Tirion patch kept after verification (jitter removed, var -> let, == -> ===)');
    } else {
      if (outcome === 'rollback-then-fallback') { writeFileSync(TARGET, before); log('Fixer', 'Tirion patch did not verify, rolled back'); }
      writeFileSync(TARGET, FIXED_PRICING);
      log('Fixer', 'Applied labelled deterministic fallback patch (proven flake, exact rules listed)');
      state.fixes.push('sample pricing: deterministic fallback patch (jitter removed, var -> let, == -> ===), Tirion attempt logged');
    }
    state.steps.fixPricing = now();
  } else if (state.steps.fixPricing) { log('Fixer', 'Fix already checkpointed, skipping redo'); }
  else if (issues.length) { log('Fixer', `Holding: ${t.failures} failures below proven-flake threshold ${FLAKE_THRESHOLD}, no fix on a guess`); }
  const after = sonarStyleCheck(TARGET); state.gateAfter = after.length;
  const verify = await runSampleTests(); state.flakes.runs += verify.runs; state.flakes.failures += verify.failures;
  state.lastVerifyFailures = verify.failures;
  log('Gatekeeper', `verify tests ${verify.runs - verify.failures}/${verify.runs} passed, issuesAfter=${after.length}, verdict=${verdict({ issuesAfter: after.length, verifyFailures: verify.failures })}`);
  await agentTurn('reporter', `Cycle ${c}: update morning report`);
  report(); save(); log('Reporter', `morning report updated, cycle ${c} checkpoint saved`);
}
const remain0 = remainingBudget({ budgetMs: BUDGET, elapsedMs: state.elapsedMs });
const deadline = Date.now() + remain0;
log('Omega', `GreenGate night shift started. budgetMs=${BUDGET} remainingMs=${remain0} intervalMs=${INTERVAL} agents=scout,fixer,gatekeeper,reporter provider=echo (deterministic tools, Tirion is the model-backed fixer)`);
save();
while (Date.now() < deadline) {
  await cycle();
  const remain = deadline - Date.now(); if (remain <= 0) break;
  log('Omega', `Sleeping ${Math.min(INTERVAL, remain)}ms until next cycle, ${remain}ms left in cumulative budget`);
  await new Promise(r => setTimeout(r, Math.min(INTERVAL, remain)));
}
report(); save(); log('Omega', 'Night shift complete. Morning report ready at runs/morning-report.md');
