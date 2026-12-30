import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { javaTrack } from '../src/data/tracks/javaTrack.ts';

const dir = mkdtempSync(join(tmpdir(), 'java-track-'));
try {
  const labs = javaTrack.lessons.filter(lesson => lesson.practice);
  assert.ok(labs.length > 0);
  for (const lesson of labs) {
    const example = lesson.codeExamples[0];
    writeFileSync(join(dir, 'Main.java'), example.code);
    const output = execFileSync('java', ['--source', '21', 'Main.java'], {
      cwd: dir, encoding: 'utf8', timeout: 15000,
    });
    assert.equal(output.trim(), example.expectedOutput, lesson.id);
    console.log('OK', lesson.id);
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}
