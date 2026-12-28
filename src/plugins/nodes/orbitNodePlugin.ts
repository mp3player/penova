import { isCustomSceneNode, type Point } from '../../model/scene';
import { defineProps, prop } from '../../sdk/propSchema';
import { buildStrokePath } from '../../sdk/strokePath';
import type { SceneNodePlugin } from '../contracts';
import { clipRayToRect } from '../shapes/clipHelpers';

const orbitProps = defineProps({
  durationMs: prop.number({
    default: 3200, min: 0, max: 12000, step: 100,
    description: 'Milliseconds for one clockwise revolution after drawing. Zero holds the initial view.',
  }),
  waitForEnd: prop.boolean({
    default: false,
    when: v => Number(v.durationMs) > 0,
    description: 'Wait for the full turn before the next step or outro. Overlaps pause.',
  }),
  radius: prop.number({
    default: 108, min: 40, max: 160, step: 2,
    description: 'Radius in board units',
  }),
});

const turn = 2 * Math.PI;
const margin = 12;

function circle(center: Point, radius: number, samples: number): Point[] {
  return Array.from({ length: samples + 1 }, (_, i) => ({
    x: center.x + radius * Math.cos(turn * i / samples),
    y: center.y + radius * Math.sin(turn * i / samples),
  }));
}

export const orbitNodePlugin: SceneNodePlugin = {
  id: 'orbit',
  name: 'One revolution',
  defaultName: 'Orbit',
  defaultColor: 'yellow',
  // Existing projects omit the flag. Only newly inserted nodes opt in automatically.
  defaultProps: { ...orbitProps.defaults, waitForEnd: true },
  propFields: orbitProps.fields,
  snippet: '[node:orbit] Orbit {durationMs: 3200, waitForEnd: true, color: yellow}',
  usage: 'The radius and point start together when this node finishes drawing. Use waitForEnd: true to reserve one turn automatically. Omit it for legacy timing. The final pose holds.',
  measure(node) {
    const side = 2 * (orbitProps.resolve(node.props).radius + margin);
    return { width: side, height: side };
  },
  clipRay(p, toward, extra) {
    return clipRayToRect(p.cx, p.cy, p.width, p.height, toward, extra);
  },
  compile(p, { pushStroke, requestMinPlayMs }) {
    if (!isCustomSceneNode(p.node)) return;
    const { radius, durationMs, waitForEnd } = orbitProps.resolve(p.node.props);
    if (waitForEnd && durationMs > 0) requestMinPlayMs?.(durationMs);
    const center = { x: p.cx, y: p.cy };
    const color = p.node.color;
    // Both curves sample the same local clock. No accumulated phase or frame history.
    const endpoint = (ms: number): Point => {
      const angle = ms > 0 && ms < durationMs ? turn * ms / durationMs : 0;
      return { x: center.x + radius * Math.cos(angle), y: center.y + radius * Math.sin(angle) };
    };
    const arm = (ms: number) => buildStrokePath(p.id + '-radius', [center, endpoint(ms)],
      { color, width: 3.5 });
    const point = (ms: number) => buildStrokePath(p.id + '-point', circle(endpoint(ms), 7, 24),
      { color, width: 3, fillOpacity: 1 });

    pushStroke(buildStrokePath(p.id + '-ring', circle(center, radius, 128),
      { color: 'white', width: 2.5, opacity: 0.86, speedFactor: 1.45 }), 50);
    pushStroke(buildStrokePath(p.id + '-center', circle(center, 3, 16),
      { color: 'white', width: 2, fillOpacity: 1 }), 30);
    pushStroke(arm(0), 30, durationMs ? arm : undefined, { sync: 'node' });
    pushStroke(point(0), 30, durationMs ? point : undefined, { sync: 'node' });
  },
};
