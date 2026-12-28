---
title: 波峰往哪边走？
aspectRatio: 16:9
subtitles: auto
---

=== scene ===
title: 正弦行波
theme: chalkboard
layout: storyboard
camera: static-overview
hand: tip-fade
pacing: crisp
---
[group#ask] Ask {arrange: free, x: -1, y: 0, say: "先找到左边的波峰。", pause: 600}
  [text#question] 波峰往哪边走？ {size: 49, maxw: 710, x: 1, y: -157, color: white}
  [node:sketch#pin] Pin {svg: "M0 0 L10 14 L20 0 Z", x: -191, y: -55, w: 40, h: 40, color: yellow}
[node:wave#signal] Signal {title: "sin(x − t)", source: formula, fn: "sin(x-t)", domain: "0..12.5664", yrange: "-1.2..1.2", samples: 144, speed: 1, w: 570, h: 230, color: cyan, x: 0, y: 20, say: "看左边的波峰，往哪边走？", minPlayMs: 2600}
[text#answer] 波峰向右移动 {x: 0, y: 174, size: 32, color: yellow, say: "波峰向右移动。", pause: 1300}
