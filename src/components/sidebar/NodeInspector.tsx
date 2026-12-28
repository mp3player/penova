import React from 'react';
import { useI18n } from '../../i18n';
import { isCustomSceneNode, SceneNode } from '../../model/scene';
import { sceneNodeRegistry, ShapePlugin, useRegistryList } from '../../plugins';
import {
  filterVisibleFields,
  PropFieldDescriptor,
} from '../../sdk/propSchema';
import { resolveNodeSchemaBinding } from '../../studio/nodeSchemas';
import { propControlRegistry, resolvePropControl } from '../../studio/propControls';
import {
  PropControlContext,
  PropControlRenderer,
  StudioExtraSectionContext,
  StudioFieldUiHint,
  studioNodeUiRegistry,
} from '../../studio/uiRegistry';

interface NodeInspectorProps {
  node: SceneNode;
  stepOwner?: SceneNode;
  shapeOptions: ShapePlugin[];
  topVertices: SceneNode[];
  supportsGroups: boolean;
  onUpdateNode: (nodeId: string, updater: (node: SceneNode) => SceneNode) => void;
  onAddChildToGroup: (groupId: string, kind: 'text' | 'shape') => void;
}

const rendererIdMap = new WeakMap<object, number>();
let nextRendererId = 1;

function getRendererId(fn: object): number {
  let id = rendererIdMap.get(fn);
  if (id === undefined) {
    id = nextRendererId++;
    rendererIdMap.set(fn, id);
  }
  return id;
}

/**
 * Dedicated fiber host for each property control so controls using React Hooks
 * (`useState`, `useEffect`, `useSyncExternalStore`) never attach to NodeInspector's
 * own hook list when `visibleFields` changes or controls are swapped dynamically.
 */
const PropControlHost: React.FC<{
  renderControl: PropControlRenderer;
  ctx: PropControlContext;
}> = ({ renderControl, ctx }) => <>{renderControl(ctx)}</>;

const ExtraSectionHost: React.FC<{
  renderExtra: (ctx: StudioExtraSectionContext) => React.ReactNode;
  ctx: StudioExtraSectionContext;
}> = ({ renderExtra, ctx }) => <>{renderExtra(ctx)}</>;

export const NodeInspector: React.FC<NodeInspectorProps> = ({
  node,
  stepOwner,
  shapeOptions,
  topVertices,
  supportsGroups,
  onUpdateNode,
  onAddChildToGroup,
}) => {
  const { t, pluginName } = useI18n();

  // Subscribe reactively to both Engine node registry and Browser UI registries
  useRegistryList(propControlRegistry);
  useRegistryList(studioNodeUiRegistry);
  useRegistryList(sceneNodeRegistry);

  const binding = resolveNodeSchemaBinding(node, {
    supportsGroups,
    topVertices,
    t,
  });
  // In a storyboard, the top-level group owns the step. Route only the
  // built-in pause editor to it, leaving plugin fields called "pause" intact.
  const ownerBinding = stepOwner && resolveNodeSchemaBinding(stepOwner, {
    supportsGroups, topVertices, t,
  });
  const uiExt = studioNodeUiRegistry.get(binding.uiId);
  const visibleFields = filterVisibleFields(
    binding.fields,
    binding.resolvedValues
  );

  const issues = isCustomSceneNode(node)
    ? sceneNodeRegistry.get(binding.uiId)?.validateProps?.(node) ?? []
    : [];
  const advanced = new Set(binding.advancedKeys);
  const commonFields = visibleFields.filter(f => !advanced.has(f.key));
  const advancedFields = visibleFields.filter(f => advanced.has(f.key));

  const renderFieldCell = (field: PropFieldDescriptor) => {
    const hint: StudioFieldUiHint | undefined =
      uiExt?.fieldHints?.[field.key] ?? binding.fallbackHints?.[field.key];
    const control = resolvePropControl(field, uiExt);
    if (!control) return null;

    const label = hint?.labelKey
      ? t(hint.labelKey)
      : hint?.label ?? field.key;
    const placeholder = hint?.placeholderKey
      ? t(hint.placeholderKey)
      : hint?.placeholder ?? field.description;

    const groupPause = stepOwner && ownerBinding &&
      field.key === (isCustomSceneNode(node) ? '$pause' : 'pause');
    const target = groupPause ? stepOwner : node;
    const editor = groupPause ? ownerBinding : binding;
    const key = groupPause ? 'pause' : field.key;
    const effectiveDefault =
      editor.fieldDefaults?.[key] ?? field.default;
    const explicitVal = editor.explicitValues[key];
    const resolvedVal = editor.resolvedValues[key];
    const canReset =
      effectiveDefault !== undefined &&
      explicitVal !== undefined &&
      explicitVal !== effectiveDefault;

    const ctx: PropControlContext = {
      field,
      value: explicitVal,
      resolvedValue: resolvedVal,
      effectiveDefault,
      label: groupPause ? t('inspector.groupPause') : label,
      placeholder,
      hint,
      canReset,
      onChange: (nextVal) =>
        onUpdateNode(target.id, (curr) => editor.write(curr, key, nextVal)),
      onReset: () =>
        onUpdateNode(target.id, (curr) => editor.reset(curr, key)),
      node,
      shapeOptions,
      topVertices,
      t,
      pluginName,
    };

    const span = hint?.span ?? 2;
    const hostKey = `${node.id}:${field.key}:${getRendererId(control)}`;
    return (
      <div
        key={field.key}
        style={{
          gridColumn: span === 2 ? '1 / -1' : 'auto',
          minWidth: 0,
        }}
      >
        <PropControlHost key={hostKey} renderControl={control} ctx={ctx} />
        {issues.filter(issue => issue.key === field.key).map((issue, index) => (
          <small key={index} role="status" style={{ color: 'var(--accent)' }}>
            {issue.message}
          </small>
        ))}
      </div>
    );
  };

  const extraSection = uiExt?.renderExtra;

  return (
    <div
      style={{
        marginTop: 8,
        paddingTop: 8,
        borderTop: '1px solid var(--border-subtle)',
        display: 'flex',
        flexDirection: 'column',
        gap: 7,
      }}
    >
      {binding.badgeText && (
        <div
          style={{
            fontSize: 10.8,
            fontWeight: 600,
            color: 'var(--accent)',
            letterSpacing: 0.2,
          }}
        >
          {binding.badgeText}
        </div>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '7px 6px',
          alignItems: 'center',
        }}
      >
        {commonFields.map(renderFieldCell)}
        {advancedFields.length > 0 && (
          <details key={node.id} style={{ gridColumn: '1 / -1' }}>
            <summary style={{ cursor: 'pointer', fontSize: 12 }}>{t('inspector.advanced')}</summary>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 6 }}>
              {advancedFields.map(renderFieldCell)}
            </div>
          </details>
        )}
      </div>

      {extraSection && (
        <ExtraSectionHost
          key={`${binding.uiId}:${getRendererId(extraSection)}`}
          renderExtra={extraSection}
          ctx={{
            node,
            onUpdateNode,
            onUpdateProps: (nextProps) =>
              onUpdateNode(node.id, (curr) =>
                isCustomSceneNode(curr) ? { ...curr, props: nextProps } : curr
              ),
            onAddChildToGroup,
            t,
          }}
        />
      )}
    </div>
  );
};
