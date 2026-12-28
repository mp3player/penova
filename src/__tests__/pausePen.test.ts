import { describe, expect, it } from 'vitest';
import orbit from '../../docs/examples/phase6c/fade.penova.md?raw';
import wave from '../../docs/examples/phase6c/wave.penova.md?raw';
import control from '../../docs/examples/phase6c/control.penova.md?raw';
import { parseProjectScript } from '../engine/parser/projectScript';
import { compileProjectTimeline } from '../engine/timeline/projectTimeline';
import { evaluateTimelineAt } from '../engine/timeline/timelineEvaluator';
import { evaluateSceneFrameSnapshot } from '../engine/render/frameSnapshot';

function compile(src: string) {
  const { project, warnings } = parseProjectScript(src);
  expect(warnings).toEqual([]);
  const { timeline, scene } = compileProjectTimeline(project).segments[0];
  const pen = (ms: number) => evaluateTimelineAt(timeline, ms).pen;
  return { timeline, scene, pen, subs: project.subtitles };
}

describe('tip-fade', () => {
  it('preserves drawing, short gaps, captions and the final exit', () => {
    const a = compile(orbit);
    const b = compile(orbit.replace('tip-fade', 'tip-only'));
    expect(a.subs).toEqual(b.subs);
    expect(a.timeline.totalDurationMs).toBe(b.timeline.totalDurationMs);
    const [, demo, answer] = a.timeline.steps;
    for (let ms = 0; ms < a.timeline.totalDurationMs; ms += 10) {
      if (ms < demo.drawEndMs || ms >= answer.drawStartMs) {
        expect(a.pen(ms)).toEqual(b.pen(ms));
      }
    }
    const middle = demo.drawEndMs + 1500;
    expect(b.pen(middle).visible).toBe(true);
    expect(evaluateSceneFrameSnapshot(a.scene, a.timeline, middle, 960, 540).pen.visible).toBe(false);
  });

  it.each(['crisp', 'linear', 'natural', 'deliberate'])('fades once and returns before drawing with %s pacing', pacing => {
    const { timeline, pen } = compile(orbit.replace('pacing: crisp', 'pacing: ' + pacing));
    const [, demo, answer] = timeline.steps;
    const end = demo.drawEndMs;
    const start = answer.drawStartMs;
    for (const fps of [24, 30, 60]) {
      let last = 1;
      for (let t = end; t < start; t += 1000 / fps) {
        const { alpha } = pen(t);
        if (t < start - 360) expect(alpha).toBeLessThanOrEqual(last);
        else expect(alpha).toBeGreaterThanOrEqual(last);
        last = alpha;
      }
    }
    expect(pen(start).alpha).toBe(1);
    expect(pen(start - 180).alpha).toBeCloseTo(0.5);
    expect(pen(end + 500)).toMatchObject({ visible: false, alpha: 0 });
  });

  it('includes the lead-in when testing the 1100 ms boundary', () => {
    for (const pause of [779, 780]) {
      const { timeline, pen } = compile(orbit.replace('pause: 650', 'pause: ' + pause));
      expect(pen(timeline.steps[0].drawEndMs + 500).visible).toBe(pause === 779);
    }
  });

  it('keeps the reference comparison synchronized and withholds the answer', () => {
    const a = compile(wave);
    const b = compile(control);
    expect(a.subs).toEqual(b.subs);
    const signal = a.timeline.steps[1];
    expect(signal.drawEndMs).toBe(b.timeline.steps[1].drawEndMs);
    expect(a.subs?.find(c => c.text.includes('向右'))?.startMs).toBe(signal.drawEndMs + 2600);
    expect(compile(wave.replace('minPlayMs: 2600', 'minPlayMs: 2600, pause: 1800')).timeline.totalDurationMs)
      .toBe(a.timeline.totalDurationMs);
  });
});
