# Night Shift submission draft: GreenGate
Tagline: Wake up to a green gate.
Live dashboard: https://greengate-production.up.railway.app (fallback: https://societyhatematt.github.io/greengate/)
Chore: flaky tests + Sonar issues, the two things that make CI untrustworthy.
Crew: Scout (evidence), Fixer (Tirion, Copilot provider signed in), Gatekeeper (tests + SonarQube Cloud gate), Reporter (morning report). All run on Omega with checkpoint resume.
Proof: runs/night-shift.log (6h), runs/morning-report.md, pull-the-plug resume in log, SonarQube Cloud gate passed (0 issues): https://sonarcloud.io/summary/new_code?id=societyhatematt_greengate
Demo script (<=3min): 0:00 flaky test failing randomly. 0:30 crew + Omega agents. 1:00 Tirion fix session. 1:40 pull the plug, restart, resumes, no redo. 2:10 gate before/after, morning report. 2:45 dashboard + close.
Feedback: Tirion headless --prompt is ideal for agent-to-agent fixes; Omega checkpoint/resume made the 6h run trustworthy.
