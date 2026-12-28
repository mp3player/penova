import {
  createCardNode, createConnectorNode, createCustomNode, createShapeNode, createTextNode,
} from '../model/builders';
import { findNodeById, isCustomSceneNode, LessonScene, resolveCustomNodeKind, SceneNode } from '../model/scene';
import type { LayoutPlugin, SceneNodePlugin, ShapePlugin } from '../plugins/contracts';

export function positionActions(index: number, count: number) {
  const valid = index >= 0 && index < count;
  return {
    previous: valid && index > 0,
    next: valid && index + 1 < count,
    deleteScene: valid && count > 1,
    transition: valid && index + 1 < count,
  };
}

export interface CreateAction {
  id: string;
  label: string;
  unavailable?: 'create.needPair' | 'create.needTarget';
  create(): SceneNode;
}

export function creationContext(
  scene: LessonScene,
  selectedId: string | null,
  layout: LayoutPlugin,
  plugins: readonly SceneNodePlugin[],
  shapes: readonly ShapePlugin[],
  labels: { text: string; shape: string; card: string; edge: string },
  pluginName: (id: string, fallback: string) => string
) {
  const overlays = new Set(plugins.filter(p => p.isOverlay).map(p => p.id));
  const vertices: SceneNode[] = [];
  function collect(nodes: SceneNode[]) {
    for (const node of nodes) {
      if (node.type === 'connector' ||
          (isCustomSceneNode(node) && overlays.has(resolveCustomNodeKind(node)))) continue;
      vertices.push(node);
      if (node.type === 'group' && (node.arrange ?? 'card') !== 'card') collect(node.children);
    }
  }
  collect(scene.nodes);
  const selected = vertices.find(n => n.id === selectedId);
  const first = selected ?? vertices[0];
  const second = vertices.find(n => n !== first);
  function nextId(stem: string) {
    let i = 1;
    while (findNodeById(scene.nodes, `${stem}-${i}`)) i++;
    return `${stem}-${i}`;
  }
  const actions: CreateAction[] = [
    { id: 'text', label: labels.text, create: () =>
      createTextNode({ id: nextId('text'), text: labels.text, fontSize: 21, align: 'center' }) },
  ];
  if (shapes.length) {
    const shape = shapes.find(s => s.id === 'rounded')?.id ?? shapes[0].id;
    actions.push({ id: 'shape', label: labels.shape, create: () =>
      createShapeNode({ id: nextId('shape'), name: labels.shape, shape, width: 160, height: 90, fitMode: 'fixed' }) });
    actions.push({ id: 'card', label: labels.card, create: () =>
      createCardNode({ id: nextId('card'), label: labels.card, shape, color: 'cyan' }) });
  }
  if (layout.supportsEdges) {
    actions.push({
      id: 'edge', label: labels.edge,
      unavailable: second ? undefined : 'create.needPair',
      create: () => {
        if (!first || !second) throw new Error('A connection needs two nodes');
        return createConnectorNode({
          id: nextId('edge'), fromId: first.id, toId: second.id, color: first.color,
        });
      },
    });
  }
  for (const plugin of plugins) {
    const target = plugin.isOverlay && plugin.propFields?.find(f => f.format === 'node-ref');
    actions.push({
      id: 'node:' + plugin.id,
      label: pluginName(plugin.id, plugin.name),
      unavailable: target && !first ? 'create.needTarget' : undefined,
      create: () => {
        const props = { ...plugin.defaultProps };
        if (target && first) props[target.key] = '#' + first.id;
        return createCustomNode({
          id: nextId('widget'), kind: plugin.id, name: plugin.defaultName ?? plugin.name,
          color: plugin.defaultColor ?? 'cyan', props,
        });
      },
    });
  }
  return { actions, vertices };
}
