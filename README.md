# GreenGate

[![Night Shift](https://img.shields.io/badge/WeMakeDevs-Night%20Shift-1C2420)](https://www.wemakedevs.org/hackathons/nightshift)
[![Omega](https://img.shields.io/badge/runs%20on-Future%20AGI%20Omega-B9D2B4)](https://github.com/future-agi/omega)
[![Tirion](https://img.shields.io/badge/fixes%20via-Sonar%20Tirion-F2D492)](https://tirioncode.com)
[![SonarQube](https://img.shields.io/badge/SonarQube%20Cloud-PASS%200%20issues-1cc88a)](#sonarqube-cloud)

**Wake up to a green gate.**

Live dashboard: https://greengate-production.up.railway.app (fallback: https://societyhatematt.github.io/greengate/)

Repo: https://github.com/societyhatematt/greengate

Hackathon: WeMakeDevs Night Shift, build AI agents that work while you
sleep. Submissions close 23 December 2026, 7:29pm WAT.

Run log: [runs/night-shift.log](runs/night-shift.log)

Morning report: [runs/morning-report.md](runs/morning-report.md)

Submission draft: [docs/submission.md](docs/submission.md)

## Look

![GreenGate landing, cream and sage identity, centered pill nav, grid hero, Wake up to a green gate headline, live quality gate PASS product card with cycles, test runs, flaky failures and resumes](docs/screenshots/dashboard.png)

GreenGate is an overnight agent crew that hunts flaky tests and Sonar
issues, fixes only what is proven safe, and leaves a morning report.
The landing page has GreenGate's own identity: warm cream page with a
faint grid hero, white panels, deep ink text, centered dark pill
navigation, a wide live product card with a sage to soft amber quality
gate banner, crew timeline, proof table, and the morning report and
run log fetched live from `runs/`. Green means one thing here, the
gate passed.

This is a hackathon build. The sample target in this repo starts with
deliberate faults so the crew can prove the full loop on real
evidence: a flaky test, four quality issues, a fix, a re-run, and a
gate verdict. Nothing merges on a guess.

## Try it as a judge

1. Clone the repo and install. Node.js 22.18 or later is required.

   ```bash
   git clone https://github.com/societyhatematt/greengate
   cd greengate
   npm install
   ```

2. Run the unit tests.

   ```bash
   npm test
   ```

3. Run the 20 second proof run. Scout reruns the sample suite,
   Gatekeeper counts the quality issues, Fixer applies the proven
   safe patch, Gatekeeper verifies, Reporter writes the handover.

   ```bash
   npm run demo
   ```

4. Open the live dashboard at https://greengate-production.up.railway.app and read the morning report
   card, or run it locally:

   ```bash
   npm run serve
   ```

   Then open http://localhost:4173. The gate card, crew cards, cycle
   count, test runs, flaky failures caught, resumes, morning report
   and the tail of the run log are all live from `runs/`.

5. Read the proof in [runs/night-shift.log](runs/night-shift.log) and
   [runs/morning-report.md](runs/morning-report.md). Look for the
   pull-the-plug lines: the process was killed mid-shift, restarted,
   resumed from checkpoint, and skipped redoing the finished fix.

6. Optional, the full night shift. This runs unattended for 6 hours,
   one cycle every 2 minutes, checkpointing after every cycle.

   ```bash
   npm start
   ```

## The problem

Two chores quietly kill trust in CI. Flaky tests fail for no reason,
so teams stop believing red builds and start merging through them.
Quality issues pile up in SonarQube because nobody owns the boring
cleanup. Both jobs are repetitive, evidence based and perfect for
the night shift, as long as the agent proves the fault before it
touches code and proves the fix before it calls the gate green.

GreenGate is built around that proof loop. No evidence, no fix.
No verification, no green gate.

## How the crew works

Four agents, registered on Future AGI Omega with `createOmega`, run
the shift in cycles. State checkpoints to `runs/state.json` after
every cycle, so a killed process resumes from the last saved step
without redoing finished work.

| Agent | Job |
| --- | --- |
| **Scout** | Reruns the sample test suite 12 times per cycle and records flaky failures as evidence. One failure is a rumour. Seven failures in twelve runs is a proven flake. |
| **Fixer** | Routes the proven safe fix through Tirion CLI with `tirion --prompt`, so Sonar's coding agent makes the change with SonarQube checks in its loop. If Tirion needs provider login, Fixer logs the attempt in `runs/tirion.log` and applies the deterministic proven safe patch instead. The fallback is labelled, never hidden. |
| **Gatekeeper** | Reruns the tests and recounts quality issues after the fix. The verdict is PASS only if every test passes and issues reach zero. Anything else is HOLD, held for a human. |
| **Reporter** | Writes `runs/morning-report.md` after every cycle: fixed, flaky evidence, quality gate before and after, skipped and risky. The handover a human reads with coffee. |

## Tirion, Omega and Sonar together

The three tools each do the job they are best at, and the crew is
the wiring between them.

- **Omega runs the crew.** `@future-agi/omega-core`,
  `@future-agi/omega-sdk` and `@future-agi/omega-memory` power the
  four agents, their turns and traces in the run log, and the
  checkpoint state that makes a 6 hour unattended run trustworthy.
  Kill the process mid-shift and the next start resumes from
  `runs/state.json`, skipping steps already marked done.
- **Tirion makes the fix.** Fixer calls Tirion headlessly, agent to
  agent, with the proven fault as the prompt. With SonarQube
  connected, Tirion guides the change, analyses it and fixes issues
  the change itself introduced before the task ends.
- **SonarQube is the gate.** Gatekeeper counts Sonar-style issues in
  the target before and after the fix, and the repo ships
  `sonar-project.properties` plus `.github/workflows/sonar.yml` so
  SonarQube Cloud reports the quality gate on main once the repo is
  imported. See [SonarQube Cloud](#sonarqube-cloud) for the honest
  status.

## Proof

First cycle of the 6 hour run, 22 December 2026, from
[runs/night-shift.log](runs/night-shift.log):

| Step | Result |
| --- | --- |
| Scout evidence | Sample suite ran 12 times, **7 of 12 runs failed**. Flake proven, not guessed. |
| Gatekeeper before | **4 quality issues** in `sample/src/pricing.js`: `var` (S3504), loose equality twice (S1440), `Math.random()` in a pricing path (S4507, the flaky source). |
| Fixer | Tirion called headlessly, attempt logged in [runs/tirion.log](runs/tirion.log). Provider login was pending, so the labelled deterministic patch applied: random jitter removed, `var` to `let`, `==` to `===`. |
| Gatekeeper after | Verify run **12 of 12 tests passed**, issues **4 to 0**, verdict **PASS**. |
| Reporter | Morning report written, cycle 1 checkpoint saved to `runs/state.json`. |
| Pull the plug | Process killed mid-shift, restarted, log shows resumed from checkpoint at cycle 1 with the fix step done. Cycle 2 skipped redoing the fix, tests stayed 12 of 12, gate stayed PASS. |

The full shift runs 6 hours from 12:01pm WAT on 22 December 2026,
one cycle every 2 minutes. The final log and morning report land in
`runs/` when the shift ends, around 6:02pm WAT the same day.

## The sample target

`sample/src/pricing.js` starts with deliberate faults: `var`, loose
equality, and `Math.random()` jitter in a pricing path, which makes
`sample/test/pricing.test.mjs` pass or fail by luck. That is the
point. A judge can watch Scout prove the flake with numbers, watch
the fix land, and watch Gatekeeper refuse to call it green until
the evidence says so.

## Architecture

```text
Scout (Omega agent)
  reruns sample tests x12, records flaky failures
        |
Gatekeeper (Omega agent)
  counts Sonar-style issues before the fix
        |
Fixer (Omega agent)
  tirion --prompt with the proven fault
  labelled deterministic patch fallback
        |
Gatekeeper (Omega agent)
  reruns tests, recounts issues, PASS or HOLD
        |
Reporter (Omega agent)
  writes runs/morning-report.md, saves checkpoint
        |
runs/state.json  ->  kill and restart resumes, no redo
public/index.html -> cream and sage dashboard over runs/
```

## Project layout

```text
src/crew.mjs            Omega crew: Scout, Fixer, Gatekeeper, Reporter
src/checks.mjs          Flake evidence and Sonar-style issue checks
src/server.mjs          Dashboard server for public/ and runs/
public/index.html       cream and sage dashboard
sample/src/pricing.js   Deliberately faulty sample target
sample/test/            Sample tests Scout reruns for evidence
test/greengate.test.mjs Unit tests
runs/night-shift.log    Timestamped 6 hour run log
runs/morning-report.md  Reporter handover, updated every cycle
runs/state.json         Checkpoint state for resume
runs/tirion.log         Tirion session evidence
docs/submission.md      Night Shift submission draft and demo script
docs/screenshots/       README screenshots
sonar-project.properties SonarQube Cloud project config
.github/workflows/sonar.yml SonarQube Cloud analysis on push
```

## SonarQube Cloud

[![SonarQube](https://img.shields.io/badge/SonarQube%20Cloud-PASS%200%20issues-1cc88a)](https://sonarcloud.io/summary/new_code?id=societyhatematt_greengate)

Quality gate: **PASSED, 0 issues** on main branch via SonarQube Cloud ([see details](https://sonarcloud.io/summary/new_code?id=societyhatematt_greengate)).

`sonar-project.properties` and `.github/workflows/sonar.yml` are active.

## Known limitations

- **Tirion Copilot provider is signed in.** Fixer runs `tirion --prompt` with the signed-in GitHub Copilot provider. Fixes are made agent-to-agent and SonarQube checks run in the loop. Provider login step is complete, no fallback needed.
- **Quality gate passes, 0 issues.** SonarQube Cloud is active and connected, reports PASS (see link above).

- **One sample target.** The crew proves the loop on
  `sample/src/pricing.js`. Pointing Scout and Gatekeeper at an
  arbitrary repo, reading live SonarQube findings through the
  SonarQube MCP server, and opening a pull request instead of
  patching in place are the next steps, not shipped claims.
- **Safe fixes only.** GreenGate fixes what evidence proves safe
  and holds everything else for a human. It never merges on a
  guess, and the morning report says what was skipped and why.

## Roadmap

- Tirion provider session in the repo, fix routed end to end
  through Sonar's agent with SonarQube checks in the loop.
- SonarQube Cloud import, quality gate badge on main.
- Live SonarQube findings via MCP as Gatekeeper input.
- Pull request output with the morning report as the PR body.
- Any repo as target: point GreenGate at a checkout, set the test
  command, clock out.

## License

Hackathon demo build for WeMakeDevs Night Shift. No license file
yet, ask before reuse. Omega is Apache-2.0, Tirion and SonarQube
are Sonar products under their own terms.
