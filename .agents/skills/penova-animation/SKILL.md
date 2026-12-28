---
name: penova-animation
description: >-
  Create, storyboard, validate, and export hand-drawn board animations
  (chalkboard, whiteboard, blueprint, and handwritten letters) using Penova's
  declarative `.penova.md` script pipeline and self-contained headless SVG
  export runner. Use this skill whenever the user asks to generate a hand-drawn
  explainer video, animated diagram, teaching storyboard, or `.penova.md` script.
---

# Penova Animation Skill (Self-Contained)

This skill package is self-contained for script checks and SVG output: it bundles Penova's headless engine, registries, built-in plugins, script codecs, and SVG exporters directly inside `./scripts/render-script.ts` with zero external repository or `node_modules` dependencies. You can copy `.agents/skills/penova-animation/` to any workspace and run it standalone.

---

## Workflow

### Step 1: Plan the storyboard

For a new brief, use the [visual review worksheet](./references/VISUAL_REVIEW.md) before writing. Record the relationship, first object, action, evidence left on screen and spoken line for each scene. Start from the matching template when one fits.

Identify the audience, target duration, language, aspect ratio and the one idea the viewer should retain. For a general lesson, start with the topic and omit Penova branding. Use a small number of related objects per scene. A single clear focal point can fill a scene. Keep colors and type consistent. Change the camera or layout only when it clarifies a new relationship.

Choose the scene plugin combination that matches the pedagogical goal:

| Scene Intent | `theme` | `layout` | `camera` | `transition` |
| :--- | :--- | :--- | :--- | :--- |
| Step-by-step pipeline / timeline | `chalkboard` or `whiteboard` | `flow-horizontal` / `flow-vertical` | `auto-follow` | `chalkboard-eraser` |
| Central thesis branching out | `blueprint` or `chalkboard` | `mindmap` | `auto-follow` or `progressive-fit` | `chalkboard-eraser` |
| Categorized architecture / layers | `blueprint` | `concept-graph` | `progressive-fit` | `crossfade` |
| Long-form letter / narrative wrap-up | `letter-paper` | `document` | `pen-follow` | `page-turn` |
| One conclusion, a two-way comparison or three stages | Choose a [paired template](references/STORYBOARDS.md) | `storyboard` | `static-overview` | `crossfade` |
| Custom spatial sketch / mixed atoms | Any | `freeform` | `static-overview` | `crossfade` |

Default choices if unspecified: `aspectRatio: 16:9`, `subtitles: auto`, `hand: hand-chalk`.

### Step 2: Author the `.penova.md` Script

Write a `.penova.md` file with optional project frontmatter followed by `=== scene ===` blocks:

1. **Diagram scenes** (`flow-horizontal`, `flow-vertical`, `mindmap`, `concept-graph`, `freeform`, `storyboard`):
   - Optional scene metadata:
     - `spotlight: true` dims previously drawn steps while keeping the active node (and any annotated target) at full brightness, then restores everything during the outro.
     - `pacing: natural | crisp | deliberate | linear` controls drawing rhythm (fast-in/slow-out stroke dynamics, corner pauses, between-part breathing room, and 3-beat pen settle; defaults to `natural`).
     - `font: theme-default | xiaolai | marker | kuaile | longcang | blueprint-hand | wenkai | kaiti-stroke` sets an optional handwriting font preset for the scene (`kaiti-stroke` renders pure vector stroke-by-stroke KaiTi outlines; custom fonts use per-stroke CJK pixel partitioning).
   - Supports direct **Mermaid flowcharts** (`flowchart LR` / `flowchart TD` / `graph TD` / `subgraph` / `-.->` / chained edges) inside a scene body via auto-detection.
   - Cards: `[root|step|concept|highlight|note] Label | Optional Subtitle {color, shape: rounded|circle|cloud|underline|diamond|none, icon: <iconName>, group, say: "...", pause: <ms>}`
   - Atomic text / shapes: `[text] Content {color, size, bold, align, x, y}`, `[shape:<id>] Name {color, fit, dashed, w, h}`
   - Built-in visual widget & custom plugin nodes:
     - `[node:icon] Name {color, icon: <iconName>, size: 30}`
     - `[node:sketch] Name {color, icon: <iconName>, svg: "<path d...>", title: "Caption", w, h}`
     - `[node:code] Name {color, title: "file.ts", lines: "line1\\nline2", highlight: "2,4-5", highlightColor: yellow, w}`
     - `[node:chart] Name {color, title: "Metrics", values: "20,50,100", labels: "A,B,C", highlight: 2}` (or add `frames: "20,50,100 | 80,35,60", speed: 1.0` for post-draw statistical bar animation)
     - `[node:wave] Name {color, title: "Fourier Series", fn: "sum(k, 1, 5, sin((2*k-1)*(x - 2*t)) / (2*k-1))"}` (or real-data scrolling `values: "12,18,42,38"`, or presets `type: sine|square|fourier|audio|ecg`, with optional `domain`, `yrange`, `speed`) Optional `source: auto|formula|data|preset` selects the active input without deleting the others. Omit it for automatic selection (`fn`, then `values`, then preset).
     - `[node:orbit] Orbit {radius: 108, durationMs: 3200, waitForEnd: true, color: yellow}` draws a circle, then rotates the radius and marker clockwise once and holds. Use `durationMs: 0` for a still. Radius accepts 40–160 board units, duration accepts 0–12000 ms. Include `waitForEnd: true` for a full turn before the next step or outro. Missing or false preserves legacy timing. In groups each node starts after its own last stroke. The latest requested finish and the normal step pause overlap. Use a longer pause only for extra reading time.
     - For a traveling curve use `[node:wave] Signal {source: formula, fn: "sin(x-t)", speed: 1, minPlayMs: 6600}`. This gives a full period at this speed. Choose a viewing window for loops (0–60000 ms, default 0, ignored at speed 0). The wave continues during remaining scene time. Formula input plots a curve only. See `one-turn.penova.md` and `traveling-wave.penova.md` in examples.
     - `[node:annotate] Name {style: circle|cross|highlight|underline|check, target: "Target Label or #id", label: "Callout", color: pink}` (zero-displacement overlay emphasis)
     - Built-in icon names: `browser`, `server`, `database`, `globe`, `lock`, `handshake`, `cpu`, `brain`, `spark`, `code`, `puzzle`, `user`, `document`, `rocket`, `lightbulb`, `cat`, `chart`, `gear`, `check`, `layers`
     - Generic custom plugin: `[node:<kind>] Name {color, <prop>: <val>, say: "..."}`
   - Composite groups: `[group] Name {color, arrange: card|stack|free, gap}` + 2-space indented children
   - Arrows: `A -> B : Label`, `-.->` dashed, `#id -> #id` for duplicate names or nested group children, `(x1, y1) -> (x2, y2)` for free coordinates
2. **Letter / document scenes** (`layout: document`):
   - `# Title`, `## Heading / Salutation`, `>> Indented paragraph`, `---` (hand-drawn divider), `> Right-aligned sign-off`
   - Supports trailing metadata `{color, align, size, bold, indent, say, pause}` and mixed `[node:...]` / `[shape:...]` blocks.

For full grammar details, escaping rules (`\|`, `\\n`, quoted strings), and custom cue blocks, read [SCRIPT_GRAMMAR.md](./references/SCRIPT_GRAMMAR.md).

Use these local templates inside this skill as starting points:
- [product-brief.penova.md](./examples/product-brief.penova.md) — short Penova promo for a 35–60 second budget
- [product-promo-showcase.penova.md](./examples/product-promo-showcase.penova.md) — extended regression showcase, roughly 90 seconds in the reference environment (blueprints + live Fourier/data animations + RAG concept graph + KaiTi handwritten letter)
- [lesson-explainer.penova.md](./examples/lesson-explainer.penova.md) — 4-scene multi-layout curriculum explainer
- [freeform-and-groups.penova.md](./examples/freeform-and-groups.penova.md) — frameless typography, nested `[group]` stacks, and free arrows

### Step 3: Check against the installed runner

Run from the skill directory. Probe with `node ./scripts/render-script.ts --spec`. On Node 22.6–22.17 or an unknown .ts extension error on those releases, insert `--experimental-strip-types` immediately after `node` for every command. Use a compatible Node release if type stripping is unavailable. Inspect the actual registered IDs, aliases, defaults and examples before authoring.

~~~sh
node ./scripts/render-script.ts story.penova.md --check
node ./scripts/render-script.ts story.penova.md ./preview --strict
node ./scripts/render-script.ts story.penova.md --check --exporter=node-mp4
node ./scripts/render-script.ts story.penova.md ./final --strict --exporter=node-mp4 --fps=30
~~~

- SVG and JSON need no additional packages. MP4 needs @napi-rs/canvas and FFmpeg on PATH. Verify FFmpeg availability separately. Use PENOVA_NODE_MODULES for an external module directory and --font-dir=<dir> for local font files. Use the same options at check and export time.
- Check reads the script without writing output. Review parserWarnings, diagnostics, fontWarnings, scene intervals and durationMs. Exit 2 means resolve blocking issues. Exit 1 indicates a runner or input failure. Strict export blocks before rendering on parser warnings and error diagnostics. Unknown properties are retained with a warning. Confirm intended behavior before delivery. Do not silently substitute a missing plugin.
- Measure duration for the intended exporter. If over budget, shorten repeated labels and omit secondary points before increasing speed. If under budget, show a useful example or leave time for reading. Recheck after edits. Avoid claiming frame-accurate agreement between different render backends.
- In auto mode Wave selects a valid formula first, then numeric samples, then a preset. Select an explicit source when retaining inactive inputs. With fn, use x and t directly in the expression. The preset frequency and amplitude fields will not affect it. Leave visible time for motion after drawing. A curve does not typeset or animate individual equation symbols.

### Step 4: Review the delivered files

Keep the first script. After a strict export, follow the [timed frame review](./references/VISUAL_REVIEW.md#inspect-the-movie) on the actual movie. Log what you see before editing. Re-render and compare at the same events for at most two revision rounds. If the pixels are unavailable, mark visual review incomplete. Hand unresolved choices to the author.

Use a fresh directory per version. Read every SRT cue as speech. Use say for narration, including any intentionally narrated decoration. Avoid duplicate names in links by using explicit IDs. Check the first point of focus, the moment drawing finishes, the overview, and transitions. Inspect the actual movie for clipping and caption sync. An SVG poster alone cannot verify motion. Report any untested output. Keep the editable source and deliver the matching JSON and SRT from the final export.

### Optional: Penova product promos only

Open on a concrete Penova result, then show how a script produced it. Prefer a short visual proof over a feature inventory. Keep the product visible in the story and avoid unrelated lectures. A 35–60 second brief can use the two-scene short example. Reserve the longer showcase for requests that need more detail. Never impose these product-specific rules on ordinary explainers.
