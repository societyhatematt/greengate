import test from 'node:test'; import assert from 'node:assert/strict';
import { sonarStyleCheck } from '../src/checks.mjs';
test('checks module loads and returns array',()=>{ assert.ok(Array.isArray(sonarStyleCheck(new URL('../src/checks.mjs',import.meta.url).pathname))); });
