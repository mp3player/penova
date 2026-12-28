---
title: 概念解释 · 缓存
aspectRatio: 16:9
subtitles: auto
---

=== scene ===
title: 把常用数据放在近处
theme: whiteboard
spotlight: true
layout: storyboard
camera: static-overview
hand: tip-only
pacing: crisp
transition: crossfade
---
[text#topic] 什么是缓存？ {x: 0, y: -139, size: 64, maxw: 780, bold: true, color: white, say: "为什么第二次打开更快？", pause: 1300}
[group#Example] Example {arrange: free, x: 0, y: 6, say: "把常用数据留在近处。", pause: 1250}
  [node:icon#item-1] database {icon: database, x: -234, y: 0, size: 110, color: cyan}
  [text#item-2] 常用数据 {x: -70, y: 0, size: 35, maxw: 800, bold: true, color: white}
  [text#item-3] 就近存一份 {x: 173, y: 0, size: 41, maxw: 800, bold: true, color: cyan}
[text#result] 下次直接取用 {x: 0, y: 123, size: 37, maxw: 780, bold: true, color: white, say: "命中缓存就能直接取用。", pause: 1300}
