import { computeDiagramLayout } from '../engine/layout/diagramLayout';
import { defaultMeasureText, fitTextFontSize } from '../engine/layout/textMeasure';
import { compileTimeline } from '../engine/timeline/timelineCompiler';
import { setOffscreenCanvasFactory } from '../sdk/offscreenCanvas';
import { parseProjectFromJson, serializeProjectToJson } from '../model/projectStorage';
import { fontFallbackWarnings } from '../engine/render/fonts';
import { describe, expect, it } from 'vitest';
import shortPromo from '../../.agents/skills/penova-animation/examples/product-brief.penova.md?raw';
import promo from '../../.agents/skills/penova-animation/examples/product-promo-showcase.penova.md?raw';
import lesson from '../../.agents/skills/penova-animation/examples/lesson-explainer.penova.md?raw';
import free from '../../.agents/skills/penova-animation/examples/freeform-and-groups.penova.md?raw';
import intro from '../../docs/examples/penova-intro.penova.md?raw';
import brief from '../../docs/examples/http-brief.penova.md?raw';
import { generateScriptSpec, parseProjectScript, serializeProjectScript } from '../engine/parser/projectScript';
import { compileProjectTimeline } from '../engine/timeline/projectTimeline';

describe('delivery fixtures', () => {
  it.each(Object.entries({ promo, shortPromo, lesson, free, intro, brief }))('%s survives normalization', (_, script) => {
    const a = parseProjectScript(script);
    expect(a.warnings).toEqual([]);
    const text = serializeProjectScript(a.project);
    const b = parseProjectScript(text);
    expect(b.warnings).toEqual([]);
    expect(serializeProjectScript(b.project)).toBe(text);
    expect(b.project.scenes.map(s => s.title)).toEqual(a.project.scenes.map(s => s.title));
    expect(compileProjectTimeline(b.project).totalDurationMs).toBeGreaterThan(0);
  });
  it.each(Object.entries({ promo, shortPromo, lesson, free, intro, brief }))(
    '%s keeps layout and timing independent of native font widths', (_, script) => {
      const { project } = parseProjectScript(script);
      const baseline = compileProjectTimeline(project);
      const scenes = project.scenes;
      // Exaggerate widths to force different wraps, frames and routes if layout reads pixels.
      const ctx = { measureText: (s: string) => ({ width: s.length * 40 }) };
      setOffscreenCanvasFactory(() => ({ getContext: () => ctx }) as unknown as HTMLCanvasElement);
      const layouts = (() => {
        try {
          expect(defaultMeasureText('A', '20px sans-serif')).toBe(40);
          expect(fitTextFontSize(['AB', 'C'], '20px sans-serif', 20, 70, 10)).toBe(15);
          return scenes.map(scene => computeDiagramLayout(scene));
        } finally {
          setOffscreenCanvasFactory(null);
        }
      })();
      layouts.forEach((layout, idx) => {
        const actual = compileTimeline(scenes[idx], layout);
        const expected = baseline.segments[idx].timeline;
        const times = (t: typeof actual) => t.allItems.map(i => [i.id, i.startMs, i.endMs]);
        expect(times(actual)).toEqual(times(expected));
        expect(actual.totalDurationMs).toBe(expected.totalDurationMs);
      });
    }
  );

  it('retains unknown plugin data during permissive editing', () => {
    const {project} = parseProjectScript('=== scene ===\nlayout: flow-horizontal\n---\n[node:future] Future {extension: keep}');
    const copy = parseProjectScript(serializeProjectScript(project)).project;
    expect(copy.scenes[0].nodes[0]).toMatchObject({props:{extension:'keep'}});
  });
});

describe('subtitle sources', () => {
  it('omits decorative elements but keeps explicit narration and actual text', () => {
    const cues = parseProjectScript(promo).project.subtitles!;
    expect(cues.map(c => c.text)).not.toContain('Divider');
    expect(cues.filter(c => ['Focus', 'Cite'].includes(c.text))).toHaveLength(0);
    const custom = brief.replace('PageMark {', 'PageMark {say: "Focus", ');
    expect(parseProjectScript(custom).project.subtitles?.at(-1)?.text).toBe('Focus');
    expect(parseProjectScript(brief).project.subtitles).toHaveLength(6);
  });
  it('keeps manual subtitles and respects disabled captions', () => {
    const manual = parseProjectScript(brief + '\n=== subtitles ===\n100 -> 200 : Divider');
    expect(manual.project.subtitles).toMatchObject([{startMs:100,endMs:200,text:'Divider'}]);
    expect(parseProjectScript(brief.replace('subtitles: auto', 'subtitles: off')).project.subtitles).toBeUndefined();
  });
});

describe('delivery resources and timing', () => {
  it('keeps fonts, spotlight and pacing through a JSON reopen', () => {
    const input = parseProjectScript(promo).project;
    const copy = parseProjectFromJson(serializeProjectToJson(input)).project;
    expect(copy.subtitleMode).toBe('auto');
    const settings = (p: typeof input) => p.scenes.map(s => [s.font,s.pacing,s.spotlight]);
    expect(settings(copy)).toEqual(settings(input));
    expect(fontFallbackWarnings(copy.scenes, new Set(['Penova WenKai']))).toEqual([]);
    expect(fontFallbackWarnings(copy.scenes, new Set())[0]).toContain('Scene 1: missing Penova WenKai');
  });
  it('retimes auto cues after editing and keeps fixed cues intact', () => {
    const edited = brief.replace('输入网址 |','在浏览器的地址栏输入网址 |').replace('pause: 1650', 'pause: 3650');
    const start = (text: string) => parseProjectScript(text).project.subtitles![1].startMs;
    expect(start(edited)).toBeGreaterThan(start(brief));
    const manual = parseProjectScript(edited + '\n=== subtitles ===\n100 -> 200 : Manual').project;
    expect(parseProjectScript(serializeProjectScript(manual)).project.subtitles).toEqual(manual.subtitles);
  });
});

describe('authoring diagnostics', () => {
  const inspect = (line: string) => parseProjectScript('=== scene ===\nlayout: flow-horizontal\n---\n' + line);
  it('detects missing plugins, bounds, typos and enums without destroying raw values', () => {
    expect(inspect('[node:future] Example {key: keep}').diagnostics[0].severity).toBe('error');
    const p = inspect('[node:wave] Example {type: typo, freq: 999, typo: 2}');
    expect(p.diagnostics).toEqual(expect.arrayContaining([
      expect.objectContaining({key:'type',severity:'error',scene:1}),
      expect.objectContaining({key:'freq',message:expect.stringContaining('Effective value: 12')}),
      expect.objectContaining({key:'typo',severity:'warning'}),
    ]));
    expect(p.project.scenes[0].nodes[0]).toMatchObject({props:{freq:999,typo:2}});
  });
  it('uses plugin logic for formula aliases and precedence', () => {
    expect(inspect('[node:wave] Example {formula: "1 + * 2"}').diagnostics[0]).toMatchObject({key:'formula',severity:'error'});
    expect(inspect('[node:wave] Example {fn: "sin(x-t)", freq: 2}').diagnostics[0]).toMatchObject({key:'freq',severity:'warning'});
    expect(inspect('[node:wave] Example {w: 300, formula: "sin(x-t)"}').diagnostics).toEqual([]);
  });
  it('keeps unrecognized options in both project formats', () => {
    const original = inspect('[node:wave] A {extension: keep, speed: 0}').project;
    const json = parseProjectFromJson(serializeProjectToJson(original)).project;
    const copy = parseProjectScript(serializeProjectScript(json));
    expect(copy.diagnostics).toEqual([expect.objectContaining({key:'extension', severity:'warning'})]);
    expect(copy.project.scenes[0].nodes[0]).toMatchObject({props:{extension:'keep', speed:0}});
  });
  it('provides concrete choices and defaults to the Skill', () => {
    const spec = generateScriptSpec();
    for (const item of ['sine | square | fourier', 'aliases=expr/formula', 'default="sine"', 'Example: [node:wave]', 'harmonics requires type=fourier']) expect(spec).toContain(item);
  });
});
