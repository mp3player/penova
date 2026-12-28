import { describe, expect, it } from 'vitest';
import moving from '../../.agents/skills/penova-animation/examples/one-turn.penova.md?raw';
import wave from '../../.agents/skills/penova-animation/examples/traveling-wave.penova.md?raw';
import still from '../../docs/examples/phase5/still.penova.md?raw';
import parallel from '../../docs/examples/phase5/parallel.penova.md?raw';
import { generateScriptSpec, parseProjectScript, serializeProjectScript } from '../engine/parser/projectScript';
import { evaluateSceneFrameSnapshot, renderSceneFrameSvg } from '../engine/render/frameSnapshot';
import { compileProjectTimeline } from '../engine/timeline/projectTimeline';
import { isCustomSceneNode } from '../model/scene';
import { glyphProviderRegistry } from '../plugins/registry';
import { orbitNodePlugin } from '../plugins/nodes/orbitNodePlugin';

function compile(script: string) {
  const { project, warnings } = parseProjectScript(script);
  expect(warnings).toEqual([]);
  const { scene, timeline } = compileProjectTimeline(project).segments[0];
  const item = (id: string) => {
    const result = timeline.allItems.find(i => i.id === id);
    if (result?.kind !== 'stroke') throw Error('Missing stroke ' + id);
    return result;
  };
  const frame = (ms: number) => evaluateSceneFrameSnapshot(scene, timeline, ms, 1920, 1080);
  const svg = (ms: number) => renderSceneFrameSvg(scene, timeline, ms, 1920, 1080);
  return { project, timeline, item, frame, svg };
}

describe('post-draw demonstrations', () => {
  it('keeps per-character times, motion and captions stable across glyph renderers', () => {
    const script = moving.replace(', pause: 3800', '');
    const baseline = compile(script);
    const spans = ({ timeline }: typeof baseline) => timeline.allItems.flatMap(i =>
      i.kind === 'text-line' ? i.spans : []);
    const timing = (run: typeof baseline) => spans(run).map(s => [s.char, s.startMs, s.endMs]);
    const id = 'test-variable-ink';
    glyphProviderRegistry.register({
      id, name: 'Variable ink', priority: 1000,
      resolveStrokes({ char }) {
        return Array.from({ length: char === '哪' ? 1 : 8 }, () => ({
          points: [{ x: 0, y: 0 }, { x: 3, y: 4 }], length: 5,
        }));
      },
    });
    try {
      const rendered = compile(script);
      expect(spans(rendered)[0].glyph.segments).toHaveLength(1);
      expect(spans(baseline)[0].glyph.segments.length).toBeGreaterThan(1);
      expect(timing(rendered)).toEqual(timing(baseline));
      expect(rendered.item('demo-point').animateStartMs).toBe(baseline.item('demo-point').animateStartMs);
      expect(rendered.project.subtitles).toEqual(baseline.project.subtitles);
      expect(rendered.timeline.totalDurationMs).toBe(baseline.timeline.totalDurationMs);
    } finally {
      glyphProviderRegistry.unregister(id);
    }
  });

  it('synchronizes the radius and point after the final pen stroke, then holds', () => {
    const { item, timeline, frame, svg } = compile(moving);
    const arm = item('demo-radius');
    const dot = item('demo-point');
    const start = dot.endMs;
    expect(arm.endMs).toBeLessThan(start);
    expect(arm.animateStartMs).toBe(start);
    expect(dot.animateStartMs).toBe(start);
    expect(timeline.steps[2].startMs - start).toBeGreaterThanOrEqual(3200);
    for (const stroke of [arm, dot]) {
      expect(stroke.animate!(0)).toEqual(stroke.stroke);
      expect(stroke.animate!(3200)).toEqual(stroke.stroke);
      expect(stroke.animate!(9100)).toEqual(stroke.stroke);
    }
    const at = (ms: number) => frame(ms).strokes.find(s => s.id === arm.id)!.stroke.points;
    expect(at(start - 1)).toEqual(arm.stroke.points);
    expect(at(start)).toEqual(arm.stroke.points);
    const [center, quarter] = at(start + 800);
    expect(quarter.x).toBeCloseTo(center.x);
    expect(quarter.y).toBeCloseTo(center.y + 107);
    const earlier = svg(start + 800);
    expect(svg(start + 2400)).not.toBe(earlier);
    expect(svg(start + 800)).toBe(earlier);
    expect(at(start + 3201)).toEqual(arm.stroke.points);
    const box = timeline.layout.nodeMap.get('demo')!;
    for (const fps of [24, 30, 60]) {
      for (let i = 0; i <= Math.ceil(3.2 * fps); i++) {
        const elapsed = i * 1000 / fps;
        const [c, tip] = arm.animate!(elapsed).points;
        expect(Math.hypot(tip.x - c.x, tip.y - c.y)).toBeCloseTo(107, 8);
        const marker = dot.animate!(elapsed);
        expect(marker.points.every(p =>
          Math.abs(Math.hypot(p.x - tip.x, p.y - tip.y) - 7) < 1e-7 &&
          Math.abs(p.x - box.cx) + marker.width / 2 <= box.width / 2 &&
          Math.abs(p.y - box.cy) + marker.width / 2 <= box.height / 2
        )).toBe(true);
      }
    }
  });

  it('keeps identical narration and step times for the still control', () => {
    const a = compile(moving);
    const b = compile(still);
    expect(b.project.subtitles).toEqual(a.project.subtitles);
    expect(b.timeline.totalDurationMs).toBe(a.timeline.totalDurationMs);
    expect(b.item('demo-radius').animate).toBeUndefined();
    const start = a.item('demo-point').endMs;
    for (const t of [start, start + 3200, start + 3500]) expect(a.svg(t)).toBe(b.svg(t));
    expect(a.svg(start + 800)).not.toBe(b.svg(start + 800));
  });

  it('allows overlap in one group, with independent node clocks and no double wait', () => {
    const { timeline, item, frame } = compile(parallel);
    const left = item('left-radius');
    const right = item('right-radius');
    const a = left.animateStartMs!;
    const b = right.animateStartMs!;
    expect(a).toBeLessThan(b);
    expect(b + 2400).toBeLessThan(a + 6000);
    expect(timeline.outroStartMs).toBeGreaterThanOrEqual(a + 6000);
    expect(timeline.outroStartMs - b).toBeLessThan(6000 + 2400);
    const strokes = frame(b + 2500).strokes;
    expect(strokes.find(s => s.id === right.id)!.stroke).toEqual(right.stroke);
    expect(strokes.find(s => s.id === left.id)!.stroke).not.toEqual(left.stroke);
  });

  it('reserves only missing time and moves auto cues with the step', () => {
    const src = moving.replace(', pause: 3800', '');
    const mid = compile(src);
    const deadline = mid.item('demo-point').endMs + 3200;
    expect(mid.timeline.steps[2].startMs).toBe(deadline);
    expect(mid.project.subtitles![1].endMs).toBe(deadline);
    expect(mid.project.subtitles![2].startMs).toBe(deadline);
    expect(compile(moving).timeline.steps[2].startMs).toBe(deadline + 600);
    const longer = compile(moving.replace('3200', '5200'));
    expect(longer.timeline.steps[2].startMs).toBe(deadline + 2000);
    expect(compile(serializeProjectScript(mid.project)).timeline.totalDurationMs)
      .toBe(mid.timeline.totalDurationMs);
  });

  it('keeps omitted flags, explicit opt-out and stills on the old clock', () => {
    const src = moving.replace(', pause: 3800', '');
    for (const text of [src.replace(', waitForEnd: true', ''), src.replace('waitForEnd: true', 'waitForEnd: false'),
      src.replace('3200', '0')]) {
      const { timeline, item } = compile(text);
      expect(timeline.steps[2].startMs - item('demo-point').endMs).toBe(380);
    }
    expect(orbitNodePlugin.defaultProps?.waitForEnd).toBe(true);
  });

  it('reserves the latest deadline even when the first node finishes last', () => {
    for (const right of [2400, 5100]) {
      const { timeline, item } = compile(parallel.replace('2400', String(right)));
      expect(timeline.outroStartMs).toBe(Math.max(
        item('left-point').endMs + 6000, item('right-point').endMs + right));
    }
    const old = compile(parallel.replaceAll('waitForEnd: true, ', ''));
    expect(old.timeline.totalDurationMs - old.item('left-point').endMs).toBeLessThan(6000);
  });

  it('reserves a bounded window only for moving waves that request it', () => {
    for (const text of [wave.replace('speed: 1', 'speed: 0'), wave.replace(', minPlayMs: 6600', ''),
      wave.replace('6600', '0')]) {
      const { timeline, item } = compile(text);
      expect(timeline.outroStartMs - item('signal-wave').endMs).toBe(380);
    }
    const { timeline, item } = compile(wave);
    expect(timeline.outroStartMs - item('signal-wave').endMs).toBe(6600);
    for (const invalid of ['-1', '60001', 'Infinity']) {
      expect(parseProjectScript(wave.replace('6600', invalid)).diagnostics.some(d => d.severity === 'error')).toBe(true);
    }
  });

  it('samples a traveling wave after drawing without implying a stop at one period', () => {
    const { timeline, item } = compile(wave);
    const signal = item('signal-wave');
    expect(timeline.outroStartMs - signal.endMs).toBeGreaterThan(2000 * Math.PI);
    expect(signal.animate!(0)).toEqual(signal.stroke);
    expect(signal.animate!(500).points).not.toEqual(signal.stroke.points);
    expect(signal.animate!(2000 * Math.PI).points[0].y).toBeCloseTo(signal.stroke.points[0].y);
    expect(signal.animate!(7000).points).not.toEqual(signal.stroke.points);
  });

  it('round trips the advertised snippet, zero and unknown fields', () => {
    expect(generateScriptSpec()).toContain(orbitNodePlugin.snippet);
    const src = '=== scene ===\nlayout: flow-horizontal\n---\n' + orbitNodePlugin.snippet;
    expect(parseProjectScript(src).warnings).toEqual([]);
    const { project } = parseProjectScript(src.replace('3200', '0, future: "001"'));
    const node = parseProjectScript(serializeProjectScript(project)).project.scenes[0].nodes[0];
    expect(isCustomSceneNode(node) && node.props).toMatchObject({ durationMs: 0, future: '001' });
    expect(parseProjectScript(src.replace('3200', '-1')).diagnostics.some(d => d.severity === 'error')).toBe(true);
  });
});
