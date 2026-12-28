---
title: 正弦波能拼出方波吗？
aspectRatio: 16:9
subtitles: auto
---

=== scene ===
title: 正弦波能拼出方波吗？
theme: chalkboard
font: xiaolai
layout: storyboard
camera: static-overview
hand: tip-fade
pacing: crisp
transition: crossfade
---
[group#ask] ask {arrange: free, x: -1, y: 0, say: "白色虚线是目标方波。", pause: 550}
  [text#title] 正弦波能拼出方波吗？ {x: 1, y: -172, size: 43, bold: true, maxw: 930, color: white}
[node:wave#sum] Signal {type: fourier, source: preset, harmonics: 6, freq: 1, samples: 240, speed: 0.75, minPlayMs: 4800, w: 640, h: 270, x: 0, y: 18, color: cyan, title: "目标：方波    /    叠加：正弦波", say: "逐项叠加，看蓝线怎样靠近虚线。"}
