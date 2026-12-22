# GreenGate

Wake up to a green gate.

GreenGate is an overnight agent crew for the WeMakeDevs Night Shift hackathon. It hunts flaky tests and Sonar-style issues, fixes only what is proven safe, and leaves a morning report.

## Crew (Omega)
- **Scout** reruns the sample test suite and records flaky failures as evidence.
- **Fixer** routes the proven-safe fix through Tirion CLI (`tirion --prompt`), with a deterministic patch fallback if Tirion needs provider login.
- **Gatekeeper** re-runs tests and quality checks. Verdict is PASS only if tests pass and issues reach zero.
- **Reporter** writes `runs/morning-report.md`: fixed, skipped, risky.

Agents run on Future AGI Omega (`@future-agi/omega-core`, createOmega, four registered agents). State checkpoints to `runs/state.json` after every cycle, so killing the process and restarting resumes without redoing finished fixes (pull-the-plug test).

## Run
```bash
npm install
npm run demo        # 20 second proof run
npm start           # full 6 hour night shift, cycle every 2 minutes
npm run serve       # v12 lavender dashboard on :4173
npm test
```

## Sample target
`sample/src/pricing.js` starts with deliberate issues: `var`, loose equality, and `Math.random()` jitter in a pricing path, which makes `sample/test/pricing.test.mjs` flaky. GreenGate proves the flake, fixes it, and verifies.

## SonarQube
`sonar-project.properties` and `.github/workflows/sonar.yml` are ready. Import this repo in SonarQube Cloud (free for public repos), set the `SONAR_TOKEN` GitHub secret, and the quality gate reports on main.

## Logs
- `runs/night-shift.log` timestamped agent log (6 hour run)
- `runs/state.json` checkpoint state
- `runs/morning-report.md` handover report
- `runs/tirion.log` Tirion session evidence
