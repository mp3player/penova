import importedWide from '../../docs/examples/phase7a/wide.penova.md?raw';
import importedTall from '../../docs/examples/phase7a/vertical.penova.md?raw';
import { evaluateCameraAt } from '../engine/camera/cameraDirector';
import { describe, expect, it } from 'vitest';
import { computeDiagramLayout } from '../engine/layout/diagramLayout';
import { parseProjectScript, serializeProjectScript } from '../engine/parser/projectScript';
import { compileProjectTimeline } from '../engine/timeline/projectTimeline';
import { changeProjectRatio, storyTemplate, studioPresets } from '../studio/storyTemplates';
import { parseProjectFromJson, serializeProjectToJson } from '../model/projectStorage';
import wide from '../../docs/examples/phase4/http-wide.penova.md?raw';
import vertical from '../../docs/examples/phase4/http-vertical.penova.md?raw';

describe('storyboard delivery', () => {
  it.each(['story-concept', 'story-compare', 'story-steps'])('reflows %s without replacing edits', id => {
    const original = storyTemplate(id, '16:9')!;
    const target = storyTemplate(id, '9:16')!;
    expect(studioPresets('zh-CN', '9:16')).toContain(target);
    const script = serializeProjectScript(original);
    const reread = parseProjectScript(script);
    expect(reread.warnings).toEqual([]);
    expect(reread.project.scenes[0].nodes.map(n => n.id)).toEqual(original.scenes[0].nodes.map(n => n.id));
    const edited = parseProjectFromJson(serializeProjectToJson(original)).project;
    const first = edited.scenes[0].nodes[0];
    if (first.type !== 'text') throw Error('Missing title');
    first.text = '新标题';
    first.offset = { x: 7, y: first.offset!.y };
    const portrait = changeProjectRatio(edited, '9:16');
    expect(portrait.scenes[0].nodes[0]).toMatchObject({ text: '新标题',
      offset: { x: target.scenes[0].nodes[0].offset!.x + 7 } });
    expect(portrait.scenes[0].nodes.slice(1)).toMatchObject(target.scenes[0].nodes.slice(1));
    expect(changeProjectRatio(portrait, '16:9').scenes[0].nodes[0]).toMatchObject(first);
    for (const project of [original, target]) {
      const layout = computeDiagramLayout(project.scenes[0]);
      for (const n of layout.nodeMap.values()) {
        if (n.children?.length) continue;
        expect(Math.abs(n.cx) + n.width / 2).toBeLessThan(layout.bounds.width / 2);
        expect(n.cy + n.height / 2).toBeLessThan(project.aspectRatio === '9:16' ? 165 : 185);
      }
    }
  });

  it.each([wide, vertical])('keeps six cues, the timed annotation and the approved duration', source => {
    const {project, warnings} = parseProjectScript(source);
    expect(warnings).toEqual([]);
    const timeline = compileProjectTimeline(project);
    expect(timeline.totalDurationMs).toBeGreaterThanOrEqual(35000);
    expect(timeline.totalDurationMs).toBeLessThanOrEqual(60000);
    expect(project.subtitles).toHaveLength(6);
    const layout = computeDiagramLayout(project.scenes[2]);
    const mark = layout.nodes.at(-1)!;
    expect(mark.cx).toBe(layout.nodeMap.get('outcome')!.cx);
    expect(mark.cy).toBe(layout.nodeMap.get('outcome')!.cy);
  });

  it('keeps the previous spotlight setting on other layouts', () => {
    const board = storyTemplate('story-concept', '16:9')!;
    expect(compileProjectTimeline(board).segments[0].timeline.spotlightFloor).toBe(0.64);
    const previous = {...board, scenes: board.scenes.map(s => ({...s, layoutMode:'freeform'}))};
    expect(compileProjectTimeline(previous).segments[0].timeline.spotlightFloor).toBeUndefined();
  });
});

describe('imported storyboard editing', () => {
  it.each([importedWide, importedTall])('fits grouped content on a ratio change without rewriting coordinates', script => {
    const { project } = parseProjectScript(script);
    const portrait = project.aspectRatio === '16:9';
    const next = changeProjectRatio(project, portrait ? '9:16' : '16:9');
    const [w, h] = portrait ? [200, 356] : [512, 288];
    for (const { timeline } of compileProjectTimeline(next).segments) {
      const cam = evaluateCameraAt(timeline, 1000, w, h, 'static-overview');
      for (const n of timeline.layout.nodeMap.values()) {
        if (n.children?.length) continue;
        expect((Math.abs(n.cx - cam.cx) + n.width / 2) * cam.zoom).toBeLessThan(w / 2);
        expect((Math.abs(n.cy - cam.cy) + n.height / 2) * cam.zoom).toBeLessThan(h / 2);
      }
    }
    expect(changeProjectRatio(next, project.aspectRatio)).toEqual(project);
  });

  it('retains a future node and unknown sketch fields through edits and both file formats', () => {
    const src = importedWide.replace('w: 139', 'futureWidth: 42, w: 139') +
      '\n[node:future#later] Future {badge: "v2", active: false, count: 0, x: 20, y: 10}';
    const { project } = parseProjectScript(src);
    const edited = changeProjectRatio(project, '9:16');
    edited.scenes[0].title = 'Changed';
    const saved = parseProjectFromJson(serializeProjectToJson(edited)).project;
    const reopened = parseProjectScript(serializeProjectScript(saved)).project;
    for (const p of [saved, reopened]) {
      expect(p.scenes[0].nodes[0]).toMatchObject({ children: expect.arrayContaining([
        expect.objectContaining({id: 'rimam', props: expect.objectContaining({futureWidth:42})}),
      ]) });
      expect(p.scenes.at(-1)?.nodes.at(-1)).toMatchObject({
        kind:'future', props:{badge:'v2', active:false, count:0},
      });
    }
  });
});
