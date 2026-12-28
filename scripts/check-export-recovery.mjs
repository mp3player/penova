// Integration test. All injected faults and exports stay inside one disposable directory.
// Requires the same Canvas, font and FFmpeg setup as the node-mp4 Skill runner.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const runner = resolve('.agents/skills/penova-animation/scripts/render-script.ts');
const fixture = readFileSync('docs/examples/phase7b/route1.penova.md', 'utf8');
const root = mkdtempSync(join(tmpdir(), 'penova-recovery-'));
const output = join(root, 'output');
const temp = join(root, 'temp');
const hook = join(root, 'probe.cjs');
const input = join(root, 'test.penova.md');
const pidFile = join(root, 'child.txt');

// Install hooks in the test child only. Signal delivery uses the CLI's real
// SIGINT handler without relying on a platform-specific console or process group.
const probe = `
const fs = require('node:fs');
const cp = require('node:child_process');
const fault = process.env.TEST_FAULT;
const spawn = cp.spawn;
cp.spawn = (...args) => {
  const child = spawn(...args);
  fs.writeFileSync('child.txt', String(child.pid));
  if (fault === 'pipe') {
    const writeFrame = child.stdin.write.bind(child.stdin);
    child.stdin.write = (...params) => {
      const ok = writeFrame(...params);
      process.emit('SIGINT');
      return ok;
    };
  }
  return child;
};
const log = console.log;
console.log = (...args) => {
  log(...args);
  const line = String(args[0]);
  if (line.includes('[node-mp4] ' + fault + '%')) process.emit('SIGINT');
  if (fault === 'render' && line.includes('[node-mp4] 25%')) throw Error('callback failed');
};
const write = fs.writeFileSync;
fs.writeFileSync = (path, data, ...args) => {
  if (fault === 'write' && String(path).endsWith('.mp4')) {
    write(path, data.subarray(0, 64), ...args);
    throw Object.assign(Error('disk full'), {code:'ENOSPC'});
  }
  return write(path, data, ...args);
};
const rename = fs.renameSync;
fs.renameSync = (a,b) => {
  if (fault === 'rename' && String(b).endsWith('.mp4')) throw Error('commit denied');
  return rename(a,b);
};
require('node:module').syncBuiltinESMExports();
`;

function snapshot() {
  return Object.fromEntries(readdirSync(output).map(name => [name, readFileSync(join(output, name))]));
}

function run(fault = '', code = 0, pattern = /Exported/) {
  writeFileSync(pidFile, '');
  const result = spawnSync(process.execPath, [
    '--experimental-strip-types', '--require', hook, runner, input, output,
    '--strict', '--exporter=node-mp4', '--fps=6',
  ], {
    cwd: root, encoding: 'utf8', timeout: 120000, windowsHide: true,
    env: { ...process.env, TMP: temp, TEMP: temp, TMPDIR: temp, TEST_FAULT: fault },
  });
  const log = result.stdout + result.stderr;
  assert.ifError(result.error);
  assert.equal(result.status, code, log);
  assert.match(log, pattern);
  const pid = Number(readFileSync(pidFile, 'utf8'));
  assert.ok(pid > 0, log);
  assert.throws(() => process.kill(pid, 0), { code: 'ESRCH' });
  assert.deepEqual(readdirSync(temp), []);
  assert.equal(readdirSync(output).length, 4);
  if (!fault) {
    const video = readdirSync(output).find(n => n.endsWith('.mp4'));
    const check = spawnSync('ffprobe', ['-v','error','-count_frames','-show_entries',
      'stream=nb_read_frames','-of','csv=p=0',join(output,video)], {encoding:'utf8'});
    assert.equal(check.status, 0, check.stderr);
    assert.equal(Number(check.stdout), 89);
  }
  console.log(fault || 'success', result.status, 'ffmpeg', pid, 'exited, temp empty');
}

try {
  mkdirSync(output);
  mkdirSync(temp);
  writeFileSync(hook, probe);
  writeFileSync(input, fixture);
  run();
  for (const [fault, code, pattern] of [
    ['0',130,/Export cancelled/], ['50',130,/Export cancelled/],
    ['pipe',130,/Export cancelled/],
    ['write',1,/disk full/], ['rename',1,/commit denied/], ['render',1,/callback failed/],
  ]) {
    const before = snapshot();
    // Change visible text, keeping the output filenames identical.
    writeFileSync(input, fixture.replace('过了花园往哪走？','走到花园怎么转？')
      .replace('先找到校门。','看校门。'));
    run(fault, code, pattern);
    assert.deepEqual(snapshot(), before);
    writeFileSync(input, fixture);
    run();
  }
} finally {
  rmSync(root, { recursive: true, force: true, maxRetries: 3 });
}
