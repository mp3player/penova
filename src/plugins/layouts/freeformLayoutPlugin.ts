import { deriveTeachingSteps, Point } from '../../model/scene';
import { graphScriptCodec, serializeSceneToScript } from '../codecs/scriptParser';
import { LayoutPlugin, PositionedSceneNode } from '../contracts';
import {
  buildConnectorNode,
  computeBounds,
  computeConnectorBowMap,
  finalizeLayout,
  indexNodesRecursively,
  makePositionedNode,
  routeObstacleAwareConnector,
  splitSceneNodes,
} from './shared';

export const freeformLayoutPlugin: LayoutPlugin = {
  id: 'freeform',
  name: 'Freeform',
  category: 'basic',
  icon: 'freeform',
  dragMode: 'absolute',
  supportsEdges: true,
  supportsGroups: false,
  textCodec: graphScriptCodec,
  deriveSteps: deriveTeachingSteps,
  compute: buildFreeform(false),
};

function buildFreeform(fixed: boolean): LayoutPlugin['compute'] {
  return (scene, helpers) => {
    const { vertices, ownerVertexIdMap, boundConnectors, unboundConnectors } =
      splitSceneNodes(scene.nodes);

    const positionedNodes: PositionedSceneNode[] = [];
    const positionedVertices: PositionedSceneNode[] = [];
    const nodeMap = new Map<string, PositionedSceneNode>();

    // Existing scenes without authored positions should still open as a usable grid.
    const framed = fixed && vertices.some(v => v.offset?.x || v.offset?.y);
    if (framed) {
      // makePositionedNode applies each node's offset once, relative to the frame centre.
      for (const v of vertices) {
        const placed = makePositionedNode(v, 0, 0, helpers.measureNode(v), helpers);
        positionedNodes.push(placed);
        positionedVertices.push(placed);
        indexNodesRecursively([placed], nodeMap);
      }
    } else if (vertices.length > 0) {
      const cols =
        vertices.length <= 2
          ? vertices.length
          : scene.aspectRatio === '9:16'
          ? 2
          : 3;
      const rows = Math.ceil(vertices.length / cols);
      const measuredList = vertices.map((v) => helpers.measureNode(v));

      const colWidths = new Array<number>(cols).fill(120);
      const rowHeights = new Array<number>(rows).fill(60);

      measuredList.forEach((m, idx) => {
        const c = idx % cols;
        const r = Math.floor(idx / cols);
        colWidths[c] = Math.max(colWidths[c], m.width);
        rowHeights[r] = Math.max(rowHeights[r], m.height);
      });

      const gapX = 64;
      const gapY = 56;
      const totalW =
        colWidths.reduce((s, w) => s + w, 0) + Math.max(0, cols - 1) * gapX;
      const totalH =
        rowHeights.reduce((s, h) => s + h, 0) + Math.max(0, rows - 1) * gapY;

      const colCenters: number[] = [];
      let xCursor = -totalW / 2;
      for (let c = 0; c < cols; c++) {
        colCenters.push(xCursor + colWidths[c] / 2);
        xCursor += colWidths[c] + gapX;
      }

      const rowCenters: number[] = [];
      let yCursor = -totalH / 2;
      for (let r = 0; r < rows; r++) {
        rowCenters.push(yCursor + rowHeights[r] / 2);
        yCursor += rowHeights[r] + gapY;
      }

      vertices.forEach((v, idx) => {
        const c = idx % cols;
        const r = Math.floor(idx / cols);
        const pNode = makePositionedNode(
          v,
          colCenters[c],
          rowCenters[r],
          measuredList[idx],
          helpers
        );
        positionedNodes.push(pNode);
        positionedVertices.push(pNode);
        indexNodesRecursively([pNode], nodeMap);
      });
    }

    const bowMap = computeConnectorBowMap(boundConnectors);
    const routedMidpoints: Point[] = [];
    for (const conn of boundConnectors) {
      positionedNodes.push(
        routeObstacleAwareConnector(
          conn,
          nodeMap,
          positionedVertices,
          ownerVertexIdMap,
          {
            preferredBow: bowMap.get(conn.id) ?? 0,
            routedMidpoints,
          }
        )
      );
    }
    for (const conn of unboundConnectors) {
      positionedNodes.push(buildConnectorNode(conn, nodeMap, 0));
    }

    const result = finalizeLayout(positionedNodes, []);
    if (framed) {
      const portrait = scene.aspectRatio === '9:16';
      const width = portrait ? 480 : 880;
      const height = portrait ? 880 : 480;
      // Imported boards have no paired layout. Keep authored coordinates and
      // expand the view only when visible geometry leaves the nominal frame.
      // A free group's logical box can extend far beyond its actual children.
      const leaves = Array.from(result.nodeMap.values()).filter(n => !n.children?.length);
      const ink = computeBounds(leaves, [], 0);
      const halfW = Math.max(-ink.x, ink.x + ink.width);
      const halfH = Math.max(-ink.y, ink.y + ink.height);
      const scale = Math.max(1, halfW * 2 / width, halfH * 2 / height);
      const w = width * scale;
      const h = height * scale;
      result.bounds = { x: -w / 2, y: -h / 2, width: w, height: h };
    }
    return result;
  };
}

export const storyboardLayoutPlugin: LayoutPlugin = {
  ...freeformLayoutPlugin,
  id: 'storyboard',
  name: 'Storyboard',
  // Paired templates use the same node IDs across aspect ratios, including after a rename.
  textCodec: { ...graphScriptCodec, serialize: scene => serializeSceneToScript(scene, true) },
  compute: buildFreeform(true),
  portraitCaptionY: 0.73,
  spotlightFloor: 0.64,
};
