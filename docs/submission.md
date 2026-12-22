# Night Shift submission draft: GreenGate
Tagline: Wake up to a green gate.
Chore: flaky tests + Sonar issues, the two things that make CI untrustworthy.
Crew: Scout (evidence), Fixer (Tirion), Gatekeeper (tests + quality gate), Reporter (morning report), all on Omega with checkpoint resume.
Proof: runs/night-shift.log (6h), runs/morning-report.md, pull-the-plug resume in log, SonarQube Cloud link (add after import).
Demo script (<=3min): 0:00 flaky test failing randomly. 0:30 crew + Omega agents. 1:00 Tirion fix session. 1:40 pull the plug, restart, resumes, no redo. 2:10 gate before/after, morning report. 2:45 dashboard + close.
Feedback: Tirion headless --prompt is ideal for agent-to-agent fixes; Omega checkpoint/resume made the 6h run trustworthy.
