import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const bin = resolve('packages/create-mokira/bin/create.js');
const run = (args, env = {}) => execFileSync(process.execPath, [bin, ...args], { env: { ...process.env, ...env }, stdio: 'pipe' });
const temp = () => mkdtempSync(join(tmpdir(), 'with space '));
const engine = {};

describe('create-mokira', () => {
  it('creates an app, also in a path with spaces', () => {
    const dir = join(temp(), 'my-app');
    run([dir], engine);
    for (const f of ['.gitignore', 'index.html', 'lite.config.js', 'src/main.jsx', 'src/pages/Home.jsx', 'src/components/Button.jsx', 'public/favicon.svg']) {
      expect(existsSync(join(dir, f)), f).toBe(true);
    }
    const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
    expect(pkg.name).toBe('my-app');
    expect(pkg.dependencies.mokira).toBe('^0.1.0');
  });
  it('rejects bad names and full folders', () => {
    const dir = temp();
    writeFileSync(join(dir, 'x'), '');
    expect(() => run([join(temp(), 'Bad Name')], engine)).toThrow('not a valid package name');
    expect(() => run([dir], engine)).toThrow();
  });
});
