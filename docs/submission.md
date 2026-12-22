# Night Shift submission: GreenGate

**Tagline:** Wake up to a green gate.

**The chore:** Flaky tests and Sonar issues, the two things that make
CI untrustworthy. GreenGate is an overnight crew that hunts both,
fixes only what evidence proves safe, and leaves a morning report.
Nothing merges on a guess.

## Links

- Live dashboard: https://greengate-production.up.railway.app
  (fallback: https://societyhatematt.github.io/greengate/)
- Repo: https://github.com/societyhatematt/greengate
- SonarQube Cloud gate (live status, check it yourself):
  https://sonarcloud.io/summary/overall?id=societyhatematt_greengate&branch=main
- Run log: https://github.com/societyhatematt/greengate/blob/main/runs/night-shift.log
- Morning report: https://github.com/societyhatematt/greengate/blob/main/runs/morning-report.md
- Tirion session log: https://github.com/societyhatematt/greengate/blob/main/docs/tirion-session.log
- Demo video (3 minutes or less): https://x.com/mattdreams/status/2135499195771453719

## The crew (Omega)

Four agents registered on Future AGI Omega with `createOmega`, one
trace per turn in the run log, checkpoint after every cycle in
`runs/state.json`. Honest scope: the Omega provider is Echo and
Scout/Gatekeeper/Reporter run deterministic tools; the model-backed
step is Fixer calling Tirion.

- **Scout** reruns the sample suite 12 times per cycle. Proven
  flake threshold in code: at least 3 failures in 12. Below that,
  Fixer holds and touches nothing.
- **Fixer** routes the proven fix through Tirion headlessly
  (`tirion --prompt`, GitHub Copilot provider). The Tirion patch is
  kept only if it verifies (zero issues, clean reruns); otherwise
  it is rolled back and a labelled deterministic patch applies.
- **Gatekeeper** recounts issues and reruns tests. PASS requires
  zero issues AND a clean verify run. Anything else is HOLD.
- **Reporter** writes `runs/morning-report.md`: fixed, flaky
  evidence, gate before/after, skipped and risky.

## Proof

- Final run complete, 22 December 2026: **185 cycles, 4,440 sample
  test runs, 7 flaky failures, 11 resumes, 360 of 360 active
  minutes, issues 4 to 0, last verify 12 of 12, verdict PASS.**
- Cycle 1: 7 of 12 sample runs failed (flake proven), 4 quality
  issues before, fix applied, verify 12 of 12, issues 4 to 0, PASS.
- Pull the plug: the process was killed mid-shift and resumed from
  checkpoint more than once on 22 December 2026; every resume is in
  the log, the finished fix is skipped, never redone. The 6 hour
  budget is cumulative active time checkpointed in state, resumes
  spend only what remains.
- Reproduce it yourself: `npm run demo:fresh` reseeds the faulty
  sample into `runs/demo/` with a fresh checkpoint and runs the
  full loop in about 20 seconds. `npm test` covers the threshold,
  verdict, Tirion outcome and budget logic.
- SonarQube Cloud: CI runs unit tests, generates Node lcov
  coverage for the decision core, then scans. Gate status is the
  live badge/link above, never static text in this pack.

## What it does not claim

- It does not open PRs yet. It leaves a PR-ready patch plus the
  morning report for a human to open. PR output is roadmap.
- One sample target ships today; arbitrary repos and live
  SonarQube findings via MCP are next steps.

## Demo script (3 minutes or less)

0:00 Flaky test failing by luck. 0:30 The Omega crew and the
proven-flake threshold. 1:00 Tirion fix session, kept only if it
verifies. 1:40 Pull the plug, restart, resume with no redo.
2:10 Gate before/after on SonarQube Cloud, morning report.
2:45 Live dashboard showing the completed run (185 cycles,
4,440 test runs, PASS), close.

## Feedback

Tirion headless `--prompt` is ideal for agent-to-agent fixes, and
the provider sign-in via device code worked cleanly. Omega agent
registration and per-turn traces made the crew auditable; checkpoint
resume is what makes an unattended 6 hour run trustworthy.
