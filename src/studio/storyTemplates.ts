import { parseProjectScript } from '../engine/parser/projectScript';
import type { LessonProject } from '../model/project';
import { getPresetProjects } from '../model/presets';
import { isCustomSceneNode, type AspectRatio, type SceneNode } from '../model/scene';

// The editor and the standalone Skill use exactly the same authored boards.
const sources = import.meta.glob<string>(
  '../../.agents/skills/penova-animation/templates/*.penova.md',
  { eager: true, query: '?raw', import: 'default' }
);
const titles = {
  concept: 'Concept · Cache',
  compare: 'Compare · Graphics',
  steps: 'Steps · Writing',
};
const templates = new Map<string, LessonProject>();

export function storyTemplate(id: string, ratio: AspectRatio) {
  const name = id.replace(/^story-/, '');
  if (!id.startsWith('story-') || !Object.hasOwn(titles, name)) return;
  const key = name + (ratio === '9:16' ? '-vertical' : '-wide');
  if (!templates.has(key)) {
    const source = sources[`../../.agents/skills/penova-animation/templates/${key}.penova.md`];
    const { project } = parseProjectScript(source);
    templates.set(key, { ...project, id });
  }
  return templates.get(key)!;
}

export function studioPresets(locale: 'en' | 'zh-CN', ratio: AspectRatio) {
  const boards = Object.entries(titles).map(([name, label]) => {
    const board = storyTemplate('story-' + name, ratio)!;
    return locale === 'en' ? { ...board, title: label } : board;
  });
  return [...getPresetProjects(locale), ...boards];
}

// Transfer only authored geometry. Keep the user's copy, custom properties,
// added/deleted nodes and displacement relative to the original template.
function reflow(nodes: SceneNode[], before: SceneNode[], after: SceneNode[]): SceneNode[] {
  return nodes.map(node => {
    const a = before.find(n => n.id === node.id);
    const b = after.find(n => n.id === node.id);
    if (!a || !b || a.type !== node.type || b.type !== node.type) return node;
    const offset = {
      x: (b.offset?.x ?? 0) + (node.offset?.x ?? 0) - (a.offset?.x ?? 0),
      y: (b.offset?.y ?? 0) + (node.offset?.y ?? 0) - (a.offset?.y ?? 0),
    };
    if (node.type === 'group' && a.type === 'group' && b.type === 'group') {
      return { ...node, offset, children: reflow(node.children, a.children, b.children) };
    }
    if (node.type === 'text' && a.type === 'text' && b.type === 'text') {
      return { ...node, offset, fontSize: node.fontSize === a.fontSize ? b.fontSize : node.fontSize };
    }
    if (isCustomSceneNode(node) && isCustomSceneNode(a) && isCustomSceneNode(b) &&
        node.kind === a.kind && node.kind === b.kind) {
      const props = { ...node.props };
      for (const k of ['w', 'h', 'svg']) {
        if (props[k] === a.props?.[k] && b.props?.[k] !== undefined) props[k] = b.props[k];
      }
      return { ...node, offset, props };
    }
    return { ...node, offset };
  });
}

export function changeProjectRatio(project: LessonProject, aspectRatio: AspectRatio): LessonProject {
  const from = storyTemplate(project.id, project.aspectRatio)?.scenes[0];
  const to = storyTemplate(project.id, aspectRatio)?.scenes[0];
  return {
    ...project,
    aspectRatio,
    scenes: project.scenes.map(s => ({
      ...s, aspectRatio,
      nodes: from && to && from.id === s.id && s.layoutMode === 'storyboard'
        ? reflow(s.nodes, from.nodes, to.nodes) : s.nodes,
    })),
  };
}
