import {
  CustomSceneNode,
  isCustomSceneNode,
  Point,
} from '../../model/scene';
import { compileMathExpr } from '../../sdk/mathExpr';
import { defineProps, prop } from '../../sdk/propSchema';
import { hashString, mulberry32 } from '../../sdk/random';
import {
  buildRoundedRectPoints,
  buildStrokePath,
  sketchSegment,
} from '../../sdk/strokePath';
import { PropIssue, SceneNodePlugin } from '../contracts';
import { clipRayToRect } from '../shapes/clipHelpers';

const WAVE_TYPES = ['sine', 'square', 'fourier', 'audio', 'ecg'] as const;
type WavePresetType = (typeof WAVE_TYPES)[number];

// Existing scripts infer the source. An explicit choice can keep other sources for later.
function waveSource(v: Record<string, unknown>) {
  if (v.source === 'preset' || v.source === 'formula' || v.source === 'data') return v.source;
  if (String(v.fn ?? '').trim()) return 'formula';
  return String(v.values ?? '').trim() ? 'data' : 'preset';
}

const waveProps = defineProps({
  title: prop.string({ default: 'Waveform', description: 'Waveform plot title' }),
  source: prop.enum(['auto', 'preset', 'formula', 'data'], {
    default: 'auto',
    description: 'Choose a source or infer it from fn, values, then type. Other inputs are kept.',
  }),
  type: prop.enum(WAVE_TYPES, {
    when: v => waveSource(v) === 'preset',
    default: 'sine',
    aliases: ['preset', 'mode'],
    description: 'Preset wave generator (sine, square, fourier, audio, ecg)',
  }),
  fn: prop.string({
    when: v => waveSource(v) === 'formula',
    default: '',
    aliases: ['expr', 'formula'],
    description: 'Math formula f(x, t), e.g. "sum(k, 1, 5, sin((2*k-1)*(x - 2*t)) / (2*k-1))"',
  }),
  values: prop.string({
    when: v => waveSource(v) === 'data',
    default: '',
    aliases: ['data', 'series'],
    description: 'Comma-separated data points for scrolling real-data waveform',
  }),
  domain: prop.string({
    when: v => waveSource(v) === 'formula',
    default: '0..6.283',
    description: 'Domain range "min..max" for x when fn is specified',
  }),
  yrange: prop.string({
    default: '',
    description: 'Optional fixed vertical range "min..max"',
  }),
  freq: prop.number({
    when: v => waveSource(v) === 'preset',
    default: 2,
    min: 0.25,
    max: 12,
    step: 0.25,
    description: 'Preset wave spatial cycles across plot width',
  }),
  amp: prop.number({
    when: v => waveSource(v) === 'preset',
    default: 0.8,
    min: 0.1,
    max: 1.0,
    step: 0.05,
    description: 'Preset amplitude ratio relative to half plot height',
  }),
  harmonics: prop.number({
    when: v => waveSource(v) === 'preset' && v.type === 'fourier',
    default: 4,
    min: 1,
    max: 12,
    step: 1,
    description: 'Harmonic count for preset fourier square-wave approximation',
  }),
  speed: prop.number({
    default: 1.0,
    min: 0,
    max: 6,
    step: 0.1,
    description: 'Post-draw animation speed multiplier (0 = static)',
  }),
  minPlayMs: prop.number({
    default: 0, min: 0, max: 60000, step: 100,
    when: v => Number(v.speed) > 0,
    description: 'Minimum viewing time after drawing in ms. Zero adds no wait. Does not stop the wave.',
  }),
  samples: prop.number({
    default: 56,
    min: 16,
    max: 240,
    step: 4,
    description: 'Horizontal curve sample count',
  }),
  width: prop.number({ min: 200, step: 10, aliases: ['w'] }),
  height: prop.number({ min: 140, step: 10, aliases: ['h'] }),
});

function parseRangePair(raw: string | undefined): [number, number] | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const parts = trimmed.includes('..') ? trimmed.split('..') : trimmed.split(',');
  if (parts.length !== 2) return null;
  const lo = Number.parseFloat(parts[0].trim());
  const hi = Number.parseFloat(parts[1].trim());
  if (!Number.isFinite(lo) || !Number.isFinite(hi) || hi <= lo) {
    return null;
  }
  return [lo, hi];
}

function parseValuesList(raw: string | undefined): number[] {
  if (!raw) return [];
  return raw
    .split(',')
    .map((s) => Number.parseFloat(s.trim()))
    .filter((n) => Number.isFinite(n));
}

function parseWaveConfig(node: CustomSceneNode) {
  const resolved = waveProps.resolve(node.props);
  const title = resolved.title.trim() || node.name || 'Waveform';
  const presetType = (resolved.type ?? 'sine') as WavePresetType;
  const fnSource = (waveProps.readField(node.props, 'fn') ?? '').trim();
  const compiledFn = (resolved.source === 'auto' || resolved.source === 'formula') && fnSource
    ? compileMathExpr(fnSource) : null;
  const dataValues = resolved.source === 'auto' || resolved.source === 'data'
    ? parseValuesList(resolved.values) : [];
  const domainRange = parseRangePair(resolved.domain) ?? [0, Math.PI * 2];
  const explicitYRange = parseRangePair(waveProps.readField(node.props, 'yrange'));

  return {
    title,
    presetType,
    compiledFn,
    dataValues,
    domainRange,
    explicitYRange,
    freq: resolved.freq,
    amp: resolved.amp,
    harmonics: Math.max(1, Math.round(resolved.harmonics)),
    speed: resolved.speed,
    minPlayMs: resolved.minPlayMs,
    samples: Math.max(16, Math.round(resolved.samples)),
  };
}

function smooth01(x: number): number {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
}

function evalFourierProgressive(
  u: number,
  tSec: number,
  freq: number,
  harmonics: number
): number {
  const theta = u * freq * Math.PI * 2;
  const h = Math.max(1, harmonics);
  let fadeOut = 1;
  let addSec = 0;

  if (h >= 2) {
    const stepDur = 0.75;
    const addDur = (h - 1) * stepDur;
    const holdDur = 1.4;
    const resetDur = 0.6;
    const period = addDur + holdDur + resetDur;
    const ct = ((tSec % period) + period) % period;
    if (ct <= addDur) {
      addSec = ct / stepDur;
    } else if (ct <= addDur + holdDur) {
      addSec = h - 1;
    } else {
      addSec = h - 1;
      fadeOut = 1 - smooth01((ct - (addDur + holdDur)) / resetDur);
    }
  }

  let sum = 0;
  for (let k = 1; k <= h; k++) {
    const w = k === 1 ? 1 : smooth01(addSec - (k - 2)) * fadeOut;
    if (w <= 1e-4) continue;
    const n = 2 * k - 1;
    sum += (w * Math.sin(n * theta)) / n;
  }
  return sum * (4 / Math.PI);
}

function evalPresetWave(
  type: WavePresetType,
  u: number,
  tSec: number,
  phase: number,
  freq: number,
  harmonics: number
): number {
  const baseArg = u * freq * Math.PI * 2 - phase;
  switch (type) {
    case 'square':
      return Math.tanh(6 * Math.sin(baseArg));
    case 'fourier':
      return evalFourierProgressive(u, tSec, freq, harmonics);
    case 'audio': {
      const carrier =
        0.52 * Math.sin(u * freq * Math.PI * 4 - phase * 1.35) +
        0.33 * Math.sin(u * freq * Math.PI * 7.4 + phase * 0.9) +
        0.24 * Math.cos(u * freq * Math.PI * 2.2 - phase * 2.1);
      const envelope = 0.25 + 0.75 * Math.sin(u * Math.PI);
      return carrier * envelope;
    }
    case 'ecg': {
      const cyc = ((u * freq - phase / (Math.PI * 2)) % 1 + 1) % 1;
      const pWave = 0.16 * Math.exp(-Math.pow((cyc - 0.18) / 0.045, 2));
      const qDip = -0.22 * Math.exp(-Math.pow((cyc - 0.36) / 0.016, 2));
      const rPeak = 0.98 * Math.exp(-Math.pow((cyc - 0.40) / 0.018, 2));
      const sDip = -0.32 * Math.exp(-Math.pow((cyc - 0.44) / 0.017, 2));
      const tWave = 0.28 * Math.exp(-Math.pow((cyc - 0.68) / 0.065, 2));
      return pWave + qDip + rPeak + sDip + tWave - 0.1;
    }
    case 'sine':
    default:
      return Math.sin(baseArg);
  }
}

export const waveNodePlugin: SceneNodePlugin = {
  id: 'wave',
  name: 'Dynamic Wave',
  defaultName: 'Waveform',
  defaultColor: 'cyan',
  defaultProps: { title: waveProps.defaults.title },
  snippet:
    '[node:wave] Fourier {color: cyan, title: "Fourier Series", fn: "sum(k, 1, 5, sin((2*k-1)*(x - 2*t)) / (2*k-1))"}',
  propFields: waveProps.fields,
  primaryTextKey: 'title',
  advancedKeys: ['samples', 'width', 'height', 'yrange'],
  usage: 'In auto mode, valid fn(x,t) overrides values (2+ numbers), which overrides type. ' +
    'freq and amp affect presets only. harmonics requires type=fourier. speed=0 freezes motion. Set minPlayMs for a viewing window without stopping the wave.',
  validateProps(node) {
    const cfg = parseWaveConfig(node);
    const issues: PropIssue[] = [];
    const explicit = (key: keyof ReturnType<typeof waveProps.resolve>) =>
      waveProps.readField(node.props, key) !== undefined;
    const sourceMode = waveProps.resolve(node.props).source;
    if ((sourceMode === 'formula' || (sourceMode === 'auto' && explicit('fn'))) && !cfg.compiledFn) {
      issues.push({ key: 'fn', severity: 'error', message: 'Invalid formula. Use e.g. sin(x-t). The curve would fall back to data or a preset.' });
    }
    if (sourceMode !== 'auto') {
      if (sourceMode === 'data' && cfg.dataValues.length < 2) {
        issues.push({ key: 'values', severity: 'error', message: 'Supply at least two numeric samples.' });
      }
      return issues;
    }
    if (cfg.compiledFn || cfg.dataValues.length >= 2) {
      const source = cfg.compiledFn ? 'fn' : 'values';
      for (const key of ['type', 'amp', 'freq', 'harmonics', 'values'] as const) {
        if (key === 'values' && !cfg.compiledFn) continue;
        if (explicit(key)) issues.push({ key, severity: 'warning', message: `Ignored while ${source} is active. Remove the unused field.` });
      }
    } else {
      if (explicit('values')) issues.push({ key: 'values', severity: 'error', message: 'Supply at least two numeric samples or omit values to use a preset.' });
      if (explicit('harmonics') && cfg.presetType !== 'fourier') {
        issues.push({ key: 'harmonics', severity: 'warning', message: 'Ignored unless type=fourier.' });
      }
    }
    return issues;
  },
  measure(node, ctx) {
    const explicitW = waveProps.readField(node.props, 'width');
    const explicitH = waveProps.readField(node.props, 'height');
    let width = 320;
    if (explicitW !== undefined) {
      width = explicitW;
    } else {
      const { title } = parseWaveConfig(node);
      const titleW = ctx.measureText(title, `700 15px ${ctx.fontFamily}`);
      width = Math.max(320, Math.min(560, Math.ceil(titleW + 64)));
    }
    const height = explicitH ?? 196;
    return { width, height };
  },
  clipRay(positioned, toward, extraMargin) {
    return clipRayToRect(
      positioned.cx,
      positioned.cy,
      positioned.width,
      positioned.height,
      toward,
      extraMargin
    );
  },
  compile(positioned, helpers) {
    if (!isCustomSceneNode(positioned.node)) {
      return;
    }
    const node = positioned.node;
    const cfg = parseWaveConfig(node);
    const x = positioned.cx - positioned.width / 2;
    const y = positioned.cy - positioned.height / 2;
    const rand = mulberry32(hashString(`wave:${positioned.id}`));

    // 1. Card backdrop
    const framePts = buildRoundedRectPoints(
      x,
      y,
      positioned.width,
      positioned.height,
      14,
      rand,
      3
    );
    helpers.pushStroke(
      buildStrokePath(`${positioned.id}-card`, framePts, {
        width: 2.4,
        color: node.color,
        opacity: 0.9,
        fillOpacity: 1,
        surfaceShadow: true,
        speedFactor: 1.25,
      }),
      35
    );

    // 2. Title
    helpers.pushTextLine({
      id: `${positioned.id}-title`,
      text: cfg.title,
      boxLeftX: x + 16,
      boxWidth: positioned.width - 32,
      centerY: y + 22,
      align: 'center',
      fontSize: 15,
      fontWeight: 700,
      color: node.color,
      msPerChar: 55,
      gapAfterMs: 28,
    });

    // 3. Plot area & Y-range calibration
    const plotLeft = x + 26;
    const plotRight = x + positioned.width - 22;
    const plotTop = y + 48;
    const plotBottom = y + positioned.height - 24;
    const plotW = Math.max(80, plotRight - plotLeft);
    const plotH = Math.max(50, plotBottom - plotTop);

    let yMin = -1.1;
    let yMax = 1.1;
    const useFormula = cfg.compiledFn !== null;
    const useData = !useFormula && cfg.dataValues.length >= 2;
    const isFourierPreset = !useFormula && !useData && cfg.presetType === 'fourier';
    const isMathCurve = useFormula || isFourierPreset;

    if (cfg.explicitYRange) {
      [yMin, yMax] = cfg.explicitYRange;
    } else if (isFourierPreset) {
      yMin = -1.28;
      yMax = 1.28;
    } else if (useFormula && cfg.compiledFn) {
      let minProbe = Infinity;
      let maxProbe = -Infinity;
      const [dMin, dMax] = cfg.domainRange;
      for (const tProbe of [0, 0.5, 1.0, 2.0, 3.5, 5.0]) {
        for (let i = 0; i <= 24; i++) {
          const xVal = dMin + ((dMax - dMin) * i) / 24;
          const v = cfg.compiledFn.evaluate({ x: xVal, t: tProbe });
          if (v < minProbe) minProbe = v;
          if (v > maxProbe) maxProbe = v;
        }
      }
      if (!Number.isFinite(minProbe) || !Number.isFinite(maxProbe)) {
        minProbe = -1;
        maxProbe = 1;
      }
      if (Math.abs(maxProbe - minProbe) < 1e-4) {
        yMin = minProbe - 1;
        yMax = maxProbe + 1;
      } else if (minProbe < 0 && maxProbe > 0) {
        const absMax = Math.max(Math.abs(minProbe), Math.abs(maxProbe)) * 1.12;
        yMin = -absMax;
        yMax = absMax;
      } else {
        const pad = (maxProbe - minProbe) * 0.14;
        yMin = minProbe - pad;
        yMax = maxProbe + pad;
      }
    } else if (useData) {
      const minD = Math.min(...cfg.dataValues);
      const maxD = Math.max(...cfg.dataValues);
      if (Math.abs(maxD - minD) < 1e-4) {
        yMin = minD - 1;
        yMax = maxD + 1;
      } else {
        const pad = (maxD - minD) * 0.16;
        yMin = minD - pad;
        yMax = maxD + pad;
      }
    }

    const mapValueToY = (val: number): number => {
      const norm = (val - yMin) / Math.max(1e-6, yMax - yMin);
      const rawY = plotBottom - norm * plotH;
      return Math.max(plotTop + 2, Math.min(plotBottom - 2, rawY));
    };

    const baselineVal = yMin <= 0 && yMax >= 0 ? 0 : (yMin + yMax) / 2;
    const baseY = mapValueToY(baselineVal);

    // Y-axis + dashed baseline
    helpers.pushStroke(
      buildStrokePath(
        `${positioned.id}-y-axis`,
        sketchSegment(
          { x: plotLeft, y: plotBottom },
          { x: plotLeft, y: plotTop },
          rand,
          0.75,
          12
        ),
        {
          width: 1.9,
          color: 'white',
          opacity: 0.72,
          speedFactor: 1.5,
        }
      ),
      14
    );
    helpers.pushStroke(
      buildStrokePath(
        `${positioned.id}-baseline`,
        sketchSegment(
          { x: plotLeft, y: baseY },
          { x: plotRight, y: baseY },
          rand,
          0.55,
          14
        ),
        {
          width: 1.4,
          color: 'white',
          opacity: 0.36,
          dashed: true,
          speedFactor: 1.7,
        }
      ),
      20
    );

    // 4. Higher resolution & zero random vertex jitter for mathematical/formula precision
    const sampleCount = isMathCurve ? Math.max(cfg.samples, 140) : cfg.samples;

    if (isFourierPreset) {
      const refPts: Point[] = [];
      for (let i = 0; i <= sampleCount; i++) {
        const u = i / sampleCount;
        const sq = Math.sign(Math.sin(u * cfg.freq * Math.PI * 2)) * cfg.amp;
        refPts.push({
          x: plotLeft + 2 + u * (plotW - 4),
          y: mapValueToY(sq),
        });
      }
      helpers.pushStroke(
        buildStrokePath(`${positioned.id}-fourier-ref`, refPts, {
          width: 1.35,
          color: 'white',
          opacity: 0.24,
          dashed: true,
          speedFactor: 1.6,
        }),
        14
      );
    }

    const jitterRand = mulberry32(hashString(`wave-jitter:${positioned.id}`));
    const jitterX: number[] = [];
    const jitterY: number[] = [];
    for (let i = 0; i <= sampleCount; i++) {
      jitterX.push(isMathCurve ? 0 : (jitterRand() - 0.5) * 1.1);
      jitterY.push(isMathCurve ? 0 : (jitterRand() - 0.5) * 1.2);
    }

    const buildWaveStroke = (elapsedMs: number) => {
      const tSec = Math.max(0, elapsedMs / 1000) * cfg.speed;
      const pts: Point[] = [];
      const [dMin, dMax] = cfg.domainRange;
      const dataLen = cfg.dataValues.length;
      const phase = tSec * Math.PI * 1.6;

      for (let i = 0; i <= sampleCount; i++) {
        const u = i / sampleCount;
        let val = 0;

        if (useFormula && cfg.compiledFn) {
          const xVal = dMin + (dMax - dMin) * u;
          val = cfg.compiledFn.evaluate({ x: xVal, t: tSec });
        } else if (useData) {
          const shift = tSec * 1.4;
          const idxPos = u * (dataLen - 1) + shift;
          const i0 = ((Math.floor(idxPos) % dataLen) + dataLen) % dataLen;
          const i1 = (i0 + 1) % dataLen;
          const frac = idxPos - Math.floor(idxPos);
          const smoothFrac = (1 - Math.cos(frac * Math.PI)) * 0.5;
          val = cfg.dataValues[i0] + (cfg.dataValues[i1] - cfg.dataValues[i0]) * smoothFrac;
        } else {
          val =
            evalPresetWave(cfg.presetType, u, tSec, phase, cfg.freq, cfg.harmonics) *
            cfg.amp;
        }

        const px = plotLeft + 2 + u * (plotW - 4) + jitterX[i];
        const py = mapValueToY(val) + jitterY[i];
        pts.push({ x: px, y: py });
      }

      return buildStrokePath(`${positioned.id}-wave`, pts, {
        width: 2.8,
        color: node.color,
        opacity: 0.96,
        speedFactor: 1.15,
      });
    };

    if (cfg.speed > 0 && cfg.minPlayMs > 0) helpers.requestMinPlayMs?.(cfg.minPlayMs);
    helpers.pushStroke(
      buildWaveStroke(0),
      28,
      cfg.speed > 0 ? buildWaveStroke : undefined
    );
  },
};
