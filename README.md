# GreenGate

[![Night Shift](https://img.shields.io/badge/WeMakeDevs-Night%20Shift-1C2420)](https://www.wemakedevs.org/hackathons/nightshift)
[![Omega](https://img.shields.io/badge/runs%20on-Future%20AGI%20Omega-B9D2B4)](https://github.com/future-agi/omega)
[![Tirion](https://img.shields.io/badge/fixes%20via-Sonar%20Tirion-F2D492)](https://tirioncode.com)
[![SonarQube](https://sonarcloud.io/api/project_badges/measure?project=societyhatematt_greengate&metric=alert_status)](https://sonarcloud.io/summary/overall?id=societyhatematt_greengate&branch=main)

**Wake up to a green gate.**

Live: https://greengate-production.up.railway.app

Demo video: https://x.com/mattdreams/status/2135499195771453719

Repo: https://github.com/societyhatematt/greengate

SonarQube Cloud: https://sonarcloud.io/summary/overall?id=societyhatematt_greengate&branch=main

Run log: [runs/night-shift.log](runs/night-shift.log)

Morning report: [runs/morning-report.md](runs/morning-report.md)

Submission pack: [docs/submission.md](docs/submission.md)

Fallback dashboard: https://societyhatematt.github.io/greengate/

Hackathon: WeMakeDevs Night Shift, build AI agents that work while you
sleep. Submissions close 23 December 2026, 7:29pm WAT.

**Final run complete: 185 cycles, 4,440 test runs, 6 hours, quality
gate PASS.**

## Look

![GreenGate landing, cream forest gold identity, Wake up to a green gate headline, interactive night-shift console with overnight runs, findings and inspector](docs/screenshots/dashboard.png)

GreenGate is an overnight agent crew that hunts flaky tests and Sonar
issues, fixes only what is proven safe, and leaves a morning report.
The landing page has GreenGate's own identity: warm cream page with a
faint grid hero, white panels, deep ink text, centered dark pill
navigation, a wide live product card with a sage to soft amber quality
gate banner, crew timeline, proof table, and the morning report and
run log fetched live from `runs/`. Green means one thing here, the
gate passed.

This is a hackathon build. The sample target shipped with deliberate
faults and the crew fixed it in cycle 1; `npm run demo:fresh`
reseeds those faults into `runs/demo/` so a judge can replay the
full loop: flaky test, four quality issues, a fix, a re-run, and a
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

3. Run the reproducible fresh proof run. It reseeds the faulty
   sample into `runs/demo/` with a fresh checkpoint (the committed
   sample and the real run are untouched), Scout proves the flake,
   Gatekeeper counts issues, Fixer tries Tirion first, Gatekeeper
   verifies, Reporter writes the handover in `runs/demo/`.

   ```bash
   npm run demo:fresh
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
| **Scout** | Reruns the sample test suite 12 times per cycle and records flaky failures as evidence. The proven-flake threshold in code is at least 3 failures in 12 reruns. Below that, Fixer holds and touches nothing. |
| **Fixer** | Routes the proven safe fix through Tirion CLI with `tirion --prompt`, so Sonar's coding agent makes the change with SonarQube checks in its loop. Tirion patch is kept only if it verifies (zero issues, clean reruns). If Tirion is unavailable or its patch fails verification, it is rolled back and the labelled deterministic patch applies instead. Never an unconditional overwrite. |
| **Gatekeeper** | Reruns the tests and recounts quality issues after the fix. The verdict is PASS only if every test passes and issues reach zero. Anything else is HOLD, held for a human. |
| **Reporter** | Writes `runs/morning-report.md` after every cycle: fixed, flaky evidence, quality gate before and after, skipped and risky. The handover a human reads with coffee. |

## Tirion, Omega and Sonar together

The three tools each do the job they are best at, and the crew is
the wiring between them.

- **Omega runs the crew.** `@future-agi/omega-core` registers the
  four agents and records a trace per turn in the run log. Honest
  scope: the Omega provider is Echo, Scout/Gatekeeper/Reporter run
  deterministic tools with no LLM reasoning claimed; the one
  model-backed step is Fixer calling Tirion. Checkpoint state in
  `runs/state.json` makes the unattended run resumable.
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

The shift budget is 6 cumulative active hours, checkpointed in
`runs/state.json` (`elapsedMs`/`budgetMs`); resumes spend only the
remaining budget, they do not reset the clock. The process was
killed and resumed more than once on 22 December 2026, each resume
is in the log, and the final log and morning report land in `runs/`.

**Final run, 22 December 2026: complete.** 185 cycles, 4,440 sample
test runs, 7 flaky failures observed (all in cycle 1), 11 resumes
after interruption, 360 of 360 active minutes checkpointed, quality
issues 4 to 0, last verify 12 of 12, verdict **PASS**. See
[runs/morning-report.md](runs/morning-report.md).

## The sample target

The faulty seed lives in `src/checks.mjs` (`FAULTY_PRICING`): `var`,
loose equality, and `Math.random()` jitter in a pricing path, which
makes the sample test pass or fail by luck. The committed
`sample/src/pricing.js` is the fixed result of cycle 1;
`npm run demo:fresh` reseeds the faults in isolation for replay.

## Architecture

```mermaid
flowchart TB
    Target["Sample target<br/>sample/src/pricing.js"] --> Scout["Scout, Omega agent<br/>reruns tests 12 times"]
    Scout -->|flake evidence<br/>at least 3 failures in 12| GateBefore["Gatekeeper, Omega agent<br/>counts quality issues"]
    GateBefore -->|proven fault| Fixer["Fixer, Omega agent<br/>routes fix through Tirion"]
    Fixer -->|patch verifies| GateAfter["Gatekeeper<br/>reruns tests, recounts issues"]
    Fixer -->|Tirion unavailable or patch fails| Fallback["Labelled deterministic patch<br/>exact safe rules only"]
    Fallback --> GateAfter
    GateAfter -->|PASS: 12 of 12, issues 0| Reporter["Reporter, Omega agent<br/>writes morning report"]
    GateAfter -->|HOLD: anything else| Human["Held for a human<br/>nothing merges on a guess"]
    Reporter --> State["runs/state.json<br/>checkpoint after every cycle"]
    State -->|kill and restart| Resume["Resume from checkpoint<br/>finished work is skipped"]
    Resume --> Scout
    Reporter --> Dashboard["Live dashboard<br/>report, log, cycles, gate"]
    Repo["GreenGate repo"] --> Sonar["SonarQube Cloud<br/>quality gate on main"]
    Sonar --> Dashboard
```

| Piece | What it does | Where |
| --- | --- | --- |
| Omega crew | Registers Scout, Fixer, Gatekeeper and Reporter with `createOmega`; records a trace per agent turn | `src/crew.mjs` |
| Decision core | Unit-tested proven-flake threshold, PASS/HOLD verdict, Tirion outcome and cumulative 6 hour budget logic | `src/core.mjs` |
| Evidence checks | Reruns the sample suite, records flaky failures and counts Sonar-style issues before and after | `src/checks.mjs`, `sample/` |
| Tirion fix path | Fixer calls Tirion headlessly with the proven fault; its patch is kept only when verification passes | `src/crew.mjs`, `docs/tirion-session.log` |
| Deterministic fallback | Applies the labelled safe patch only when Tirion is unavailable or its patch fails verification | `src/crew.mjs`, `src/core.mjs` |
| Checkpoint state | Saves cycles, completed steps, elapsed budget and verdict after every cycle; restart resumes without redoing finished work | `runs/state.json` |
| Run evidence | Timestamped agent turns, pull-the-plug resumes, test evidence and final verdict | `runs/night-shift.log` |
| Morning report | Fixed, skipped, flaky evidence and quality gate before and after, written for the human handover | `runs/morning-report.md` |
| Fresh judge demo | Reseeds the faulty sample into an isolated checkpoint and replays the full loop without touching the real run | `scripts/demo-fresh.mjs` |
| Dashboard | Cream, forest and gold landing with interactive console, live report, run log and completed-shift state | `public/index.html`, `src/server.mjs` |
| SonarQube gate | Runs unit tests and coverage, then scans the repo so the public quality gate stays live, never static text | `.github/workflows/sonar.yml`, `sonar-project.properties` |
| Night Shift runner | Runs the crew continuously to the cumulative 6 hour budget and commits the final log and report | `.github/workflows/night-shift.yml` |
| Submission pack | Links, proof, honest limits, demo script and tool feedback in one judge-ready page | `docs/submission.md` |

Two details worth knowing. The Omega provider is Echo, so
Scout, Gatekeeper and Reporter run deterministic tools with no LLM
reasoning claimed; the model-backed step is Fixer calling Tirion.
The 6 hour budget is cumulative active time stored in
`runs/state.json`. Killing the process does not reset the clock or
repeat a completed fix: the next start reads the checkpoint, spends
only the remaining budget, and logs the resume. That is how the
final run reached 185 cycles, 4,440 test runs and a PASS verdict
across 11 resumes.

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
docs/submission.md      Night Shift submission pack and demo script
src/core.mjs            Unit-tested decision logic (threshold, verdict, budget)
scripts/demo-fresh.mjs  Reseeds faulty sample for a reproducible judge demo
docs/screenshots/       README screenshots
sonar-project.properties SonarQube Cloud project config
.github/workflows/sonar.yml SonarQube Cloud analysis on push
.github/workflows/night-shift.yml Continuous crew run to 6 hour budget
```

## SonarQube Cloud

[![SonarQube](https://sonarcloud.io/api/project_badges/measure?project=societyhatematt_greengate&metric=alert_status)](https://sonarcloud.io/summary/overall?id=societyhatematt_greengate&branch=main)

Quality gate status is the live SonarQube Cloud badge above, never static text ([see details](https://sonarcloud.io/summary/overall?id=societyhatematt_greengate&branch=main)). CI runs unit tests, generates Node lcov coverage for the decision core, then scans.

`sonar-project.properties` and `.github/workflows/sonar.yml` are active.

## Known limitations

- **Tirion Copilot provider is signed in** and a real Tirion session
  in this repo is logged in `docs/tirion-session.log`. In the crew
  loop Tirion is tried first and kept only if it verifies; the
  labelled deterministic fallback exists for when it cannot.
- **Quality gate is checked live, not claimed.** The badge and dashboard link to SonarQube Cloud; if the gate is red, the link shows red.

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
