import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Download,
  Play,
  Upload,
} from 'lucide-react';
import {
  generateScriptSpec,
  serializeProjectScript,
} from '../../engine/parser/projectScript';
import { LessonProject } from '../../model/project';
import { LessonScene } from '../../model/scene';
import { SceneTextCodec } from '../../plugins';
import type { CreateAction } from '../../studio/actions';
import { CreateNodeMenu } from './CreateNodeMenu';
import { useI18n } from '../../i18n';

interface ScriptCodecPaneProps {
  project: LessonProject;
  scene: LessonScene;
  actions: CreateAction[];
  codec?: SceneTextCodec;
  scriptText: string;
  warnings: string[];
  onFocus: () => void;
  onBlur: () => void;
  onChange: (value: string) => void;
  onApplyProjectScript: (raw: string) => { ok: boolean; warnings: string[] };
  onImportProjectFile: (file: File) => void;
  onExportProjectScript: () => void;
  onNotify: (msg: string) => void;
}

export const ScriptCodecPane: React.FC<ScriptCodecPaneProps> = ({
  project,
  scene,
  actions,
  codec,
  scriptText,
  warnings,
  onFocus,
  onBlur,
  onChange,
  onApplyProjectScript,
  onImportProjectFile,
  onExportProjectScript,
  onNotify,
}) => {
  const { t, codecMeta } = useI18n();
  const [mode, setMode] = useState<'scene' | 'project'>(
    codec ? 'scene' : 'project'
  );
  const [projectDraft, setProjectDraft] = useState(() =>
    serializeProjectScript(project)
  );
  const [projectWarnings, setProjectWarnings] = useState<string[]>([]);
  const [isProjectDirty, setIsProjectDirty] = useState(false);
  const justAppliedRef = useRef(false);
  const prevProjectIdRef = useRef(project.id);
  const scriptImportRef = useRef<HTMLInputElement | null>(null);
  const sceneGutterRef = useRef<HTMLDivElement | null>(null);
  const projectGutterRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!codec && mode === 'scene') {
      setMode('project');
    }
  }, [codec, mode]);

  useEffect(() => {
    const projectChanged = prevProjectIdRef.current !== project.id;
    prevProjectIdRef.current = project.id;

    if (justAppliedRef.current) {
      justAppliedRef.current = false;
      setProjectDraft(serializeProjectScript(project));
      setIsProjectDirty(false);
      return;
    }

    if (isProjectDirty && !projectChanged) {
      return;
    }

    setProjectDraft(serializeProjectScript(project));
    setIsProjectDirty(false);
    setProjectWarnings([]);
  }, [project, isProjectDirty]);

  const effectiveMode = codec ? mode : 'project';
  // React resets textarea selection on external value changes. Keep each editor's
  // position when switching modes or editing the same scene from the outline.
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const positions = useRef(new Map<string, { start: number; end: number; top: number }>());
  const editorKey = effectiveMode === 'scene' ? project.id + ':' + scene.id : project.id;
  const rememberPosition = (el: HTMLTextAreaElement) => {
    positions.current.set(editorKey, { start: el.selectionStart, end: el.selectionEnd, top: el.scrollTop });
  };
  const editorValue = effectiveMode === 'scene' ? scriptText : projectDraft;
  React.useLayoutEffect(() => {
    const el = editorRef.current;
    if (!el || el === document.activeElement) return;
    const pos = positions.current.get(editorKey);
    el.setSelectionRange(pos?.start ?? 0, pos?.end ?? 0);
    el.scrollTop = pos?.top ?? 0;
  }, [editorKey, editorValue]);

  const meta = codec ? codecMeta(codec) : null;
  const activeWarnings =
    effectiveMode === 'scene' ? warnings : projectWarnings;

  const warningLines = new Set<number>();
  for (const w of activeWarnings) {
    const m = w.match(/(?:第\s*(\d+)\s*行|line\s*(\d+))/i);
    const num = Number(m?.[1] ?? m?.[2]);
    if (Number.isFinite(num) && num > 0) {
      warningLines.add(num);
    }
  }

  const handleCopySpec = async () => {
    const spec = generateScriptSpec();
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(spec);
        onNotify(t('toast.specCopied'));
        return;
      }
      onNotify(t('toast.specCopyFailed'));
    } catch {
      onNotify(t('toast.specCopyFailed'));
    }
  };

  const handleApplyProject = () => {
    justAppliedRef.current = true;
    setIsProjectDirty(false);
    const res = onApplyProjectScript(projectDraft);
    setProjectWarnings(res.warnings);
  };

  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        padding: 10,
        gap: 9,
        minHeight: 0,
      }}
    >
      {/* Switcher between single-scene live script & multi-scene declarative project script */}
      <div
        className="studio-pill-group"
        style={{ width: '100%', display: 'flex' }}
      >
        {codec && (
          <button
            type="button"
            className={`studio-pill-item ${
              effectiveMode === 'scene' ? 'active' : ''
            }`}
            onClick={() => setMode('scene')}
            style={{ flex: 1, justifyContent: 'center', fontSize: 11.2 }}
          >
            {t('script.sceneMode')}
          </button>
        )}
        <button
          type="button"
          className={`studio-pill-item ${
            effectiveMode === 'project' ? 'active' : ''
          }`}
          onClick={() => {
            if (!isProjectDirty) {
              setProjectDraft(serializeProjectScript(project));
              setProjectWarnings([]);
            }
            setMode('project');
          }}
          style={{ flex: 1, justifyContent: 'center', fontSize: 11.2 }}
        >
          {t('script.projectMode')}
        </button>
      </div>

      {effectiveMode === 'scene' && meta ? (
        <>
          <div
            style={{
              padding: '7px 9px',
              borderRadius: 8,
              background: '#101419',
              border: '1px solid var(--border-subtle)',
              fontSize: 11.2,
              lineHeight: 1.48,
              color: 'var(--text-secondary)',
            }}
          >
            <div
              style={{
                fontWeight: 600,
                color: 'var(--accent)',
                marginBottom: 2,
              }}
            >
              {meta.hintTitle}
            </div>
            {meta.hintLines.map((hint, idx) => (
              <div key={idx}>
                <code>{hint}</code>
              </div>
            ))}
          </div>

          {codec?.appendNode && (
            <CreateNodeMenu insert actions={actions} onCreate={node =>
              onChange(codec.appendNode!(scriptText, scene, node))
            } />
          )}

          <div className="studio-code-editor">
            <div
              ref={sceneGutterRef}
              className="studio-line-gutter"
              style={{ fontSize: 12, lineHeight: 1.55 }}
              aria-hidden="true"
            >
              {Array.from(
                { length: Math.max(1, scriptText.split('\n').length) },
                (_, i) => i + 1
              ).map((ln) => (
                <div
                  key={ln}
                  style={{
                    color: warningLines.has(ln)
                      ? '#fcd34d'
                      : 'var(--text-muted)',
                    fontWeight: warningLines.has(ln) ? 700 : 400,
                    background: warningLines.has(ln)
                      ? 'rgba(245, 158, 11, 0.16)'
                      : 'transparent',
                    borderRadius: 3,
                    paddingRight: 2,
                  }}
                >
                  {ln}
                </div>
              ))}
            </div>
            <textarea
              ref={editorRef}
              className="studio-textarea"
              value={scriptText}
              onFocus={onFocus}
              onBlur={e => {
                rememberPosition(e.currentTarget);
                onBlur();
              }}
              onChange={(e) => onChange(e.target.value)}
              onScroll={(e) => {
                if (sceneGutterRef.current) {
                  sceneGutterRef.current.scrollTop = e.currentTarget.scrollTop;
                }
              }}
              spellCheck={false}
              style={{
                flex: 1,
                border: 'none',
                borderRadius: 0,
                boxShadow: 'none',
                resize: 'none',
                fontFamily: 'var(--font-mono)',
                fontSize: 12,
                lineHeight: 1.55,
                padding: '10px 10px 10px 8px',
                overflowX: 'auto',
              }}
            />
          </div>
        </>
      ) : (
        <>
          <div
            style={{
              padding: '8px 10px',
              borderRadius: 8,
              background: '#101419',
              border: '1px solid var(--border-subtle)',
              fontSize: 11.2,
              lineHeight: 1.5,
              color: 'var(--text-secondary)',
            }}
          >
            <div
              style={{
                fontWeight: 600,
                color: 'var(--accent)',
                marginBottom: 2,
              }}
            >
              {t('script.projectHintTitle')}
            </div>
            <div>{t('script.projectHintBody')}</div>
          </div>

          <input
            ref={scriptImportRef}
            type="file"
            accept=".md,.penova.md,.txt,.json,.penova.json"
            style={{ display: 'none' }}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                setIsProjectDirty(false);
                onImportProjectFile(file);
              }
              e.currentTarget.value = '';
            }}
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, alignItems: 'center' }}>
            <button
              type="button"
              className="studio-btn primary"
              onClick={handleApplyProject}
              title={t('script.applyShortcutHint')}
              style={{ flex: 1, height: 27, padding: '0 8px', fontSize: 11.5 }}
            >
              <Play size={11} />
              {t('script.applyBtn')}
              {isProjectDirty && (
                <span
                  style={{
                    fontSize: 9.8,
                    padding: '1px 5px',
                    borderRadius: 99,
                    background: 'rgba(20, 24, 31, 0.25)',
                    fontWeight: 700,
                  }}
                >
                  {t('script.unsavedBadge')}
                </span>
              )}
            </button>
            <button
              type="button"
              className="studio-btn"
              onClick={handleCopySpec}
              style={{ height: 27, padding: '0 8px', fontSize: 11.2 }}
              title={t('script.copySpecBtn')}
            >
              <BookOpen size={11} />
              {t('script.copySpecBtn')}
            </button>
            <button
              type="button"
              className="studio-btn"
              onClick={() => scriptImportRef.current?.click()}
              style={{ height: 27, padding: '0 7px', fontSize: 11.2 }}
              title={t('script.importMdBtn')}
            >
              <Upload size={11} />
            </button>
            <button
              type="button"
              className="studio-btn"
              onClick={onExportProjectScript}
              style={{ height: 27, padding: '0 7px', fontSize: 11.2 }}
              title={t('script.exportMdBtn')}
            >
              <Download size={11} />
            </button>
          </div>

          <div className="studio-code-editor">
            <div
              ref={projectGutterRef}
              className="studio-line-gutter"
              style={{ fontSize: 11.5, lineHeight: 1.5 }}
              aria-hidden="true"
            >
              {Array.from(
                { length: Math.max(1, projectDraft.split('\n').length) },
                (_, i) => i + 1
              ).map((ln) => (
                <div
                  key={ln}
                  style={{
                    color: warningLines.has(ln)
                      ? '#fcd34d'
                      : 'var(--text-muted)',
                    fontWeight: warningLines.has(ln) ? 700 : 400,
                    background: warningLines.has(ln)
                      ? 'rgba(245, 158, 11, 0.16)'
                      : 'transparent',
                    borderRadius: 3,
                    paddingRight: 2,
                  }}
                >
                  {ln}
                </div>
              ))}
            </div>
            <textarea
              ref={editorRef}
              className="studio-textarea"
              value={projectDraft}
              onBlur={e => rememberPosition(e.currentTarget)}
              onChange={(e) => {
                setProjectDraft(e.target.value);
                setIsProjectDirty(true);
              }}
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                  e.preventDefault();
                  handleApplyProject();
                }
              }}
              onScroll={(e) => {
                if (projectGutterRef.current) {
                  projectGutterRef.current.scrollTop = e.currentTarget.scrollTop;
                }
              }}
              spellCheck={false}
              style={{
                flex: 1,
                border: 'none',
                borderRadius: 0,
                boxShadow: 'none',
                resize: 'none',
                fontFamily: 'var(--font-mono)',
                fontSize: 11.5,
                lineHeight: 1.5,
                padding: '10px 10px 10px 8px',
                overflowX: 'auto',
              }}
            />
          </div>
        </>
      )}

      {activeWarnings.length > 0 && (
        <div
          style={{
            padding: '7px 9px',
            borderRadius: 7,
            background: 'rgba(245, 158, 11, 0.12)',
            border: '1px solid rgba(245, 158, 11, 0.36)',
            color: '#fcd34d',
            fontSize: 11.5,
            display: 'flex',
            flexDirection: 'column',
            gap: 3,
            maxHeight: 96,
            overflowY: 'auto',
          }}
        >
          {activeWarnings.map((w, i) => (
            <div
              key={i}
              style={{ display: 'flex', alignItems: 'center', gap: 5 }}
            >
              <AlertTriangle size={12} style={{ flexShrink: 0 }} />
              <span>{w}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
