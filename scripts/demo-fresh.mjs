// Reproducible judge demo: reseeds the faulty sample into runs/demo/ with a
// fresh checkpoint, then runs the crew there. The committed sample and the
// real 6h run in runs/ are never touched.
import { mkdirSync, writeFileSync, rmSync, readFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { FAULTY_PRICING } from '../src/checks.mjs';
const ROOT = new URL('..', import.meta.url).pathname;
const demo = ROOT + 'runs/demo/';
rmSync(demo, { recursive: true, force: true });
mkdirSync(demo + 'sample/src', { recursive: true });
mkdirSync(demo + 'sample/test', { recursive: true });
writeFileSync(demo + 'sample/src/pricing.js', FAULTY_PRICING);
writeFileSync(demo + 'sample/test/pricing.test.mjs', readFileSync(ROOT + 'sample/test/pricing.test.mjs', 'utf8'));
console.log('Seeded faulty sample at runs/demo/sample/src/pricing.js (var, ==, Math.random jitter)');
const child = spawn('node', ['src/crew.mjs'], {
  cwd: ROOT, stdio: 'inherit',
  env: { ...process.env,
    GREENGATE_RUNS_DIR: demo,
    GREENGATE_TARGET: demo + 'sample/src/pricing.js',
    GREENGATE_TEST: 'runs/demo/sample/test/pricing.test.mjs',
    GREENGATE_DURATION_MS: process.env.GREENGATE_DURATION_MS || '20000',
    GREENGATE_INTERVAL_MS: process.env.GREENGATE_INTERVAL_MS || '4000' },
});
child.on('exit', (code) => process.exit(code ?? 0));
