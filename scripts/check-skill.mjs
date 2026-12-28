// Compare the shipped single-file runner with the repository without modifying the bundle.
import { createServer } from 'vite';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import assert from 'node:assert/strict';

const skill = resolve('.agents/skills/penova-animation');
const tmp = mkdtempSync(join(tmpdir(),'penova-skill-'));
const server = await createServer({server:{middlewareMode:true,watch:null},appType:'custom'});
function run(args, status=0) {
  const p = spawnSync(process.execPath, ['--experimental-strip-types',
    join(skill,'scripts/render-script.ts'), ...args], {cwd:tmp, encoding:'utf8'});
  assert.equal(p.status,status,p.stderr + p.stdout);
  return p.stdout;
}
try {
  const parser = await server.ssrLoadModule('/src/engine/parser/projectScript.ts');
  const {compileProjectTimeline} = await server.ssrLoadModule('/src/engine/timeline/projectTimeline.ts');
  assert.equal(run(['--spec']),parser.generateScriptSpec());
  for(const dir of [join(skill,'examples'), join(skill,'templates'), resolve('docs/examples'), resolve('docs/examples/phase4'), resolve('docs/examples/phase5'), resolve('docs/examples/phase6c')]){
    for(const name of readdirSync(dir).filter(n=>n.endsWith('.penova.md'))){
      const input=join(dir,name);
      const {project,warnings}=parser.parseProjectScript(readFileSync(input,'utf8'));
      assert.deepEqual(warnings,[],name);
      const report=JSON.parse(run([input,'--check']));
      assert.equal(report.durationMs,compileProjectTimeline(project).totalDurationMs,name);
      assert.deepEqual(report.diagnostics,[],name);
      run([input,tmp,'--strict']);
      const json=join(tmp,name.replace(/\.md$/,'.json'));
      const saved=JSON.parse(readFileSync(json,'utf8')).project;
      assert.deepEqual(saved.subtitles,project.subtitles,name);
      assert.equal(parser.serializeProjectScript(saved),parser.serializeProjectScript(project),name);
      console.log(name, report.durationMs+'ms');
    }
  }
  const invalid='=== scene ===\nlayout: flow-horizontal\n---\n[node:wave#bad] Example {type: typo, freq: 999, fn: "1 + * 2"}';
  const input=join(tmp,'invalid.penova.md');
  writeFileSync(input,invalid);
  const report=JSON.parse(run([input,'blocked','--strict'],2));
  assert.deepEqual(report.diagnostics,parser.parseProjectScript(invalid).diagnostics);
  assert.equal(existsSync(join(tmp,'blocked')),false);
  console.log('Strict rejection verified');
} finally {
  await server.close();
  rmSync(tmp,{recursive:true,force:true});
}
